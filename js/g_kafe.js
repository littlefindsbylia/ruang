/* Ruang · Kafe Kos: siapkan pesanan warga sebelum mereka kehabisan sabar */
(function (R) {
  'use strict';
  const el = R.el;
  R.mesin = R.mesin || {};
  const WARGA = ['dodo', 'tata', 'pipit', 'bu_tagih', 'mbah_kapan', 'bu_sigap', 'pak_irit'];
  R.mesin.kafe = {
    nama: 'Kafe Kos', ikon: '🍳', ikonGambar: 'wajan', ket: 'Masak cepat, layani warga kos', warna: ['#C2410C', '#FDBA74'], punyaLevel: true,
    petunjuk: 'Ketuk bahan untuk menyusun pesanan, lalu ketuk pelanggan untuk menyajikan.',
    mulai(api) {
      const L = api.level, data = api.data, resep = (data.resep || []).filter(r => L.menu.includes(r.id));
      const sabarDasar = L.sabar * (R.punya('kafe_sabar') ? 1.25 : 1), tipBonus = R.punya('kafe_tip') ? .5 : .3;
      const jmlKursi = Math.min(4, L.kursi + (R.punya('kafe_kursi') ? 1 : 0));
      let sisa = L.durasi, uang = 0, piring = [], kursi = new Array(jmlKursi).fill(null), jedaMuncul = 1, selesai = false, saji = 0, marah = 0;
      const p = R.kosong(api.panggung);
      const info = el('div', { class: 'info-kafe' }, [el('span', { class: 'pil', teks: '' }), el('span', { class: 'pil', teks: '' })]);
      const meja = el('div', { class: 'meja-kafe' });
      const piringEl = el('div', { class: 'piring-kafe' });
      const rak = el('div', { class: 'rak-kafe' });
      const bahanSemua = [...new Set(resep.flatMap(r => r.bahan))];
      bahanSemua.forEach(b => rak.appendChild(el('button', { class: 'bahan', onclick: () => { if (piring.length < 5) { piring.push(b); R.bunyi('pop'); gambarPiring(); } } }, R.img(b))));
      const buang = el('button', { class: 'btn-dua', teks: '🗑️ Buang', onclick: () => { piring = []; gambarPiring(); R.bunyi('klik'); } });
      const kartuMenu = el('div', { class: 'menu-kafe' }, resep.map(r => el('div', { class: 'item-menu' }, [R.img(r.hasil), el('b', { teks: r.nama }), el('div', { class: 'mini' }, r.bahan.map(b => R.img(b)))])));
      p.appendChild(info); p.appendChild(meja); p.appendChild(el('div', { class: 'baris', gaya: 'justify-content:center;margin:6px 0' }, [piringEl, buang])); p.appendChild(rak); p.appendChild(kartuMenu);
      function gambarPiring() {
        R.kosong(piringEl).appendChild(R.img('piring', { class: 'dasar-piring' }));
        piring.forEach((b, i) => piringEl.appendChild(R.img(b, { class: 'di-piring', gaya: `left:${18 + (i % 3) * 24}%;top:${14 + Math.floor(i / 3) * 30}%` })));
      }
      function gambarMeja() {
        R.kosong(meja);
        kursi.forEach((k, i) => {
          if (!k) { meja.appendChild(el('div', { class: 'kursi kosong' }, '🪑')); return; }
          const r = k.resep, persen = Math.max(0, k.sabar / k.sabarAwal * 100);
          const d = el('button', { class: 'kursi' + (persen < 30 ? ' gelisah' : ''), onclick: () => sajikan(i) }, [
            R.img('aset/warga/' + k.warga + '.webp', { class: 'wajah' }),
            el('div', { class: 'pesanan' }, [R.img(r.hasil), L.tampilBahan ? el('div', { class: 'mini' }, r.bahan.map(b => R.img(b))) : null]),
            el('div', { class: 'sabar' }, el('div', { gaya: `width:${persen}%;background:${persen > 60 ? '#22C55E' : persen > 30 ? '#FACC15' : '#EF4444'}` }))]);
          meja.appendChild(d);
        });
      }
      const sama = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
      function sajikan(i) {
        const k = kursi[i]; if (!k || selesai) return;
        if (!piring.length) { R.toast('Susun pesanan dulu di piring!'); return; }
        if (sama(piring, k.resep.bahan)) {
          const tip = k.sabar / k.sabarAwal > .5 ? Math.round(k.resep.harga * tipBonus) : 0;
          uang += k.resep.harga + tip; saji++; R.catat('saji'); R.bunyi('koin');
          R.toast((tip ? '😋 Enak! +' + (k.resep.harga + tip) + ' (tip ' + tip + ')' : '🙂 Terima kasih! +' + k.resep.harga));
          kursi[i] = null; piring = []; gambarPiring(); gambarMeja();
        } else { R.bunyi('salah'); k.sabar -= 3; const d = meja.children[i]; d.classList.add('goyang'); setTimeout(() => d.classList.remove('goyang'), 400); R.toast('Bukan itu pesanannya…'); }
      }
      const tik = setInterval(() => {
        if (selesai) return;
        sisa -= .1; jedaMuncul -= .1;
        kursi.forEach((k, i) => { if (k) { k.sabar -= .1; if (k.sabar <= 0) { kursi[i] = null; marah++; R.bunyi('salah'); } } });
        if (sisa > 0 && jedaMuncul <= 0) {
          const i = kursi.indexOf(null);
          if (i >= 0) { const s = sabarDasar * (.85 + Math.random() * .3); kursi[i] = { warga: R.satu(WARGA), resep: R.satu(resep), sabar: s, sabarAwal: s }; R.bunyi('langkah'); }
          jedaMuncul = L.jeda[0] + Math.random() * (L.jeda[1] - L.jeda[0]);
        }
        info.children[0].textContent = '⏱️ ' + Math.max(0, Math.ceil(sisa));
        info.children[1].textContent = '🪙 ' + uang + ' / ' + L.target;
        api.skor(saji + ' saji');
        gambarMeja();
        if (sisa <= 0 && kursi.every(k => !k)) {
          selesai = true; clearInterval(tik);
          const b = uang >= L.target * 1.6 ? 3 : uang >= L.target * 1.3 ? 2 : uang >= L.target ? 1 : 0;
          api.selesai(b, b ? uang : Math.round(uang / 3), saji + ' pesanan tersaji' + (marah ? ', ' + marah + ' pelanggan pergi.' : '.'));
        }
      }, 100);
      api.bersih(() => clearInterval(tik));
      gambarPiring(); gambarMeja();
      R.pakrt(L.pesan || 'Kafe buka! Lihat pesanan di atas kepala pelanggan.');
    }
  };
})(window.R);
