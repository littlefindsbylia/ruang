/* Ruang · Balapan Kos: balap tampak atas di jalan kampung */
(function (R) {
  'use strict';
  const el = R.el;
  R.mesin = R.mesin || {};
  const WARNA_MOBIL = { balap_merah: '#EF4444', balap_biru: '#3B82F6', balap_kuning: '#FACC15', balap_hijau: '#22C55E', balap_ungu: '#A855F7', balap_emas: '#D4A017' };
  const TEMA = {
    kampung: { jalan: '#5B5B66', tepi: '#7CC36B', garis: '#FFFFFF', hiasan: ['pohon', 'rumah', 'tanaman'] },
    pantai: { jalan: '#6B6B74', tepi: '#F6D79B', garis: '#FFF6E4', hiasan: ['pantai', 'kerang', 'pohon'] },
    malam: { jalan: '#2E2E3A', tepi: '#1E3A2E', garis: '#FACC15', hiasan: ['rumah', 'lampu', 'pohon'] },
    kota: { jalan: '#4B5563', tepi: '#9CA3AF', garis: '#F5F5F4', hiasan: ['sekolah', 'toko', 'rumah'] }
  };
  function gambarMobil(x, cx, cy, w, h, warna, nitro) {
    x.save(); x.translate(cx, cy);
    if (nitro) { x.fillStyle = 'rgba(255,170,0,.8)'; x.beginPath(); x.moveTo(-w * .25, h * .5); x.lineTo(0, h * .5 + 18 + Math.random() * 10); x.lineTo(w * .25, h * .5); x.fill(); }
    x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
    x.fillStyle = warna; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 10); x.fill();
    x.fillStyle = '#1F2937'; x.fillRect(-w / 2 - 4, -h * .35, 5, h * .2); x.fillRect(w / 2 - 1, -h * .35, 5, h * .2); x.fillRect(-w / 2 - 4, h * .18, 5, h * .2); x.fillRect(w / 2 - 1, h * .18, 5, h * .2);
    x.fillStyle = 'rgba(190,230,255,.9)'; x.beginPath(); x.roundRect(-w * .36, -h * .3, w * .72, h * .22, 5); x.fill();
    x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(-w * .08, -h / 2 + 4, w * .16, h - 8);
    x.restore();
  }
  R.mesin.balap = {
    nama: 'Balapan Kos', ikon: '🏎️', ikonGambar: 'mobil_balap', ket: 'Ngebut, hindari rintangan, ambil koin', warna: ['#1D4ED8', '#93C5FD'], punyaLevel: true,
    petunjuk: 'Ketuk kiri/kanan layar (atau geser) untuk pindah lajur. Ambil ⭐ untuk turbo!',
    mulai(api) {
      const L = api.level, T = TEMA[L.tema] || TEMA.kampung;
      const warna = WARNA_MOBIL[Object.keys(WARNA_MOBIL).reverse().find(k => R.punya(k)) || 'balap_merah'] || '#EF4444';
      const p = R.kosong(api.panggung); p.style.padding = '0';
      const kv = el('canvas', { class: 'kanvas' }); p.appendChild(kv);
      const hud = el('div', { class: 'hud-balap' }); p.appendChild(hud);
      const x = kv.getContext('2d');
      let W = 0, H = 0;
      const ukur = () => { const r = p.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; kv.width = W * d; kv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };
      ukur(); addEventListener('resize', ukur);
      const n = L.lajur || 3;
      let lajur = Math.floor(n / 2), posX = 0, jarak = 0, waktu = 0, kec = 0, lambat = 0, nitro = R.punya('balap_nitro') ? 1.2 : 0, koin = 0, benda = [], muncul = 0, selesai = false, mulaiHitung = 3, garisY = 0, tabrak = 0;
      const lebarJalan = () => Math.min(W * .78, 420), kiriJalan = () => (W - lebarJalan()) / 2, xLajur = i => kiriJalan() + lebarJalan() / n * (i + .5);
      const imgs = {}; ['kerucut', 'kotak', 'ombak', 'koin', 'bintang_kilau', 'bendera_finis'].concat(T.hiasan).forEach(id => { const i = new Image(); i.src = R.emoji(id); imgs[id] = i; });
      const hiasan = []; for (let i = 0; i < 8; i++) hiasan.push({ y: i * 120, kiri: i % 2 === 0, id: R.satu(T.hiasan) });
      const pindah = d => { if (selesai || mulaiHitung > 0) return; lajur = Math.max(0, Math.min(n - 1, lajur + d)); R.bunyi('klik'); };
      let sentuh = null;
      kv.addEventListener('pointerdown', e => { sentuh = e.clientX; });
      kv.addEventListener('pointerup', e => { const dx = e.clientX - sentuh; if (Math.abs(dx) > 30) pindah(dx > 0 ? 1 : -1); else { const r = kv.getBoundingClientRect(); pindah(e.clientX - r.left < W / 2 ? -1 : 1); } });
      const kunci = e => { if (e.key === 'ArrowLeft') pindah(-1); if (e.key === 'ArrowRight') pindah(1); };
      addEventListener('keydown', kunci);
      let akhirT = performance.now(), idA = 0, jalan = true;
      function langkah(t) {
        if (!jalan) return;
        const dt = Math.min(.05, (t - akhirT) / 1000); akhirT = t;
        if (mulaiHitung > 0) { const a = Math.ceil(mulaiHitung); mulaiHitung -= dt; if (Math.ceil(mulaiHitung) !== a && mulaiHitung > 0) R.bunyi('klik'); if (mulaiHitung <= 0) R.bunyi('benar'); }
        else if (!selesai) {
          waktu += dt;
          const target = L.kecepatan * (nitro > 0 ? 1.6 : 1) * (lambat > 0 ? .45 : 1);
          kec += (target - kec) * Math.min(1, dt * 2.5);
          nitro = Math.max(0, nitro - dt); lambat = Math.max(0, lambat - dt);
          jarak += kec * dt; garisY = (garisY + kec * dt) % 60;
          muncul -= kec * dt;
          if (muncul <= 0 && jarak < L.jarak - 300) {
            const l = R.antara(0, n - 1), r = Math.random();
            const jenis = r < L.kepadatan ? R.satu(L.rintangan || ['kerucut', 'kotak']) : r < L.kepadatan + .25 ? 'koin' : r < L.kepadatan + .32 ? 'bintang_kilau' : null;
            if (jenis) benda.push({ l, y: -40, jenis });
            muncul = 120 + Math.random() * 120;
          }
          benda.forEach(b => { b.y += kec * dt; });
          const myY = H - 110;
          benda.forEach(b => {
            if (b.kena || b.l !== lajur || Math.abs(b.y - myY) > 40) return;
            b.kena = true;
            if (b.jenis === 'koin') { koin++; R.bunyi('koin'); }
            else if (b.jenis === 'bintang_kilau') { nitro = 2.2; R.bunyi('menang'); }
            else if (b.jenis === 'ombak') { lambat = .8; R.bunyi('pop'); }
            else { lambat = 1.3; tabrak++; R.bunyi('tabrak'); kv.classList.add('goyang'); setTimeout(() => kv.classList.remove('goyang'), 350); }
          });
          benda = benda.filter(b => b.y < H + 60 && !(b.kena && b.jenis !== 'ombak'));
          hiasan.forEach(h => { h.y += kec * dt * .9; if (h.y > H + 80) { h.y -= 960; h.id = R.satu(T.hiasan); } });
          if (jarak >= L.jarak) {
            selesai = true;
            const [t3, t2, t1] = L.target, b = waktu <= t3 ? 3 : waktu <= t2 ? 2 : waktu <= t1 ? 1 : 0;
            setTimeout(() => api.selesai(b, koin + b * 5, 'Waktu ' + waktu.toFixed(1) + ' detik · ' + koin + ' koin · ' + tabrak + ' tabrakan. Target ⭐⭐⭐: ' + t3 + ' detik.'), 700);
          }
        }
        posX += (xLajur(lajur) - posX) * Math.min(1, dt * 14);
        // gambar
        x.fillStyle = T.tepi; x.fillRect(0, 0, W, H);
        hiasan.forEach(h => { const im = imgs[h.id]; if (im.complete) x.drawImage(im, h.kiri ? 6 : W - 66, h.y, 60, 60); });
        x.fillStyle = T.jalan; x.fillRect(kiriJalan(), 0, lebarJalan(), H);
        x.fillStyle = '#E5E7EB'; x.fillRect(kiriJalan() - 6, 0, 6, H); x.fillRect(kiriJalan() + lebarJalan(), 0, 6, H);
        x.fillStyle = T.garis; for (let i = 1; i < n; i++) { const gx = kiriJalan() + lebarJalan() / n * i - 2; for (let y = -60 + garisY; y < H; y += 60) x.fillRect(gx, y, 4, 30); }
        const sisaJ = L.jarak - jarak;
        if (sisaJ < H) { const fy = H - 110 - sisaJ; for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#fff'; x.fillRect(kiriJalan() + i * lebarJalan() / 12, fy + j * 10, lebarJalan() / 12, 10); } }
        benda.forEach(b => { const im = imgs[b.jenis]; if (im && im.complete) x.drawImage(im, xLajur(b.l) - 24, b.y - 24, 48, 48); });
        if (!posX) posX = xLajur(lajur);
        gambarMobil(x, posX, H - 110, 42, 72, warna, nitro > 0);
        if (mulaiHitung > 0) { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.font = '90px "Lilita One"'; x.textAlign = 'center'; x.fillText(Math.ceil(mulaiHitung), W / 2, H / 2); }
        hud.textContent = '⏱️ ' + waktu.toFixed(1) + 's   🪙 ' + koin + '   🏁 ' + Math.min(100, Math.floor(jarak / L.jarak * 100)) + '%';
        idA = requestAnimationFrame(langkah);
      }
      idA = requestAnimationFrame(langkah);
      api.bersih(() => { jalan = false; cancelAnimationFrame(idA); removeEventListener('resize', ukur); removeEventListener('keydown', kunci); });
    }
  };
})(window.R);
