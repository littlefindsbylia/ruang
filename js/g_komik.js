/* Ruang · Studio Komik Mini: buat komik 1–4 panel dengan tokoh Kos Tanggal Tua */
(function (R) {
  'use strict';
  const el = R.el;
  R.mesin = R.mesin || {};
  const LATAR = [
    { id: 'langit', nama: 'Langit', g: ['#BDE8F5', '#E9F7FF'] }, { id: 'senja', nama: 'Senja', g: ['#FDBA74', '#F9A8D4'] }, { id: 'kamar', nama: 'Kamar', g: ['#FCE8D0', '#E9C9A6'] },
    { id: 'rumput', nama: 'Taman', g: ['#BDE8F5', '#8BD17C'], belah: true },
    { id: 'malam', nama: 'Malam', g: ['#1E1B4B', '#3730A3'], kunci: 'komik_latar_malam' },
    { id: 'pantai', nama: 'Pantai', g: ['#7DD3FC', '#FDE68A'], belah: true, kunci: 'komik_latar_pantai' },
    { id: 'kos', nama: 'Halaman kos', img: 'aset/dunia/latar_kos.webp', kunci: 'komik_latar_kos' }
  ];
  const TOKOH = [
    { src: 'aset/pakrt/sapa.webp', bulat: true }, { src: 'kucing' }, { src: 'anjing' }, { src: 'robot' }, { src: 'burung' }, { src: 'kelinci' }, { src: 'panda' },
    { src: 'mobil' }, { src: 'sepeda' }, { src: 'rumah' }, { src: 'pohon' }, { src: 'kue_tart' }, { src: 'balon' }, { src: 'hadiah' }, { src: 'bintang' }, { src: 'hujan' }, { src: 'matahari' }, { src: 'kilau' }
  ].concat(['senang', 'pikir', 'tunjuk'].map(p => ({ src: 'aset/pakrt/' + p + '.webp', bulat: true, kunci: 'komik_pose' })))
   .concat(['dodo', 'tata', 'pipit', 'bu_tagih', 'mbah_kapan', 'bu_sigap', 'pak_irit'].map(w => ({ src: 'aset/warga/' + w + '.webp', bulat: true, kunci: 'komik_warga' })));
  const TATA = { 1: [[0, 0, 1, 1]], 2: [[0, 0, .5, 1], [.5, 0, .5, 1]], 3: [[0, 0, 1, 1 / 3], [0, 1 / 3, 1, 1 / 3], [0, 2 / 3, 1, 1 / 3]], 4: [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5]] };
  const RASIO = { 1: 1, 2: .62, 3: 1.6, 4: 1 };

  R.mesin.komik = {
    nama: 'Studio Komik', ikon: '🎨', ikonGambar: 'palet', ket: 'Buat komikmu sendiri', warna: ['#0F766E', '#5EEAD4'], punyaLevel: false,
    mulai(api) {
      let simpanan = R.simpan.ambil('komik', null);
      const baru = n => ({ judul: 'Komikku', oleh: '', tata: n, panel: TATA[n].map((_, i) => ({ latar: LATAR[i % 4].id, el: [] })) });
      let K = simpanan || baru(4), aktif = 0, pilih = null;
      const p = R.kosong(api.panggung);
      const atas = el('div', { class: 'baris', gaya: 'justify-content:center;margin-bottom:6px' });
      const kanvas = el('div', { class: 'komik' });
      const alat = el('div', { class: 'alat-komik' });
      const laci = el('div', { class: 'laci-komik' });
      p.appendChild(atas); p.appendChild(kanvas); p.appendChild(alat); p.appendChild(laci);
      const simpan = () => R.simpan.taruh('komik', K);
      function gambarAtas() {
        R.kosong(atas);
        [1, 2, 3, 4].forEach(n => atas.appendChild(el('button', { class: 'btn-dua' + (K.tata === n ? ' aktif' : ''), teks: n + ' panel', onclick: () => { if (K.tata === n) return; const lama = K.panel; K = Object.assign(baru(n), { judul: K.judul, oleh: K.oleh }); K.panel.forEach((pp, i) => { if (lama[i]) K.panel[i] = lama[i]; }); aktif = 0; pilih = null; semua(); } })));
        atas.appendChild(el('button', { class: 'btn-dua', teks: '✏️ Judul', onclick: () => isian('Judul komik', K.judul, v => { K.judul = v; semua(); }) }));
      }
      function gayaLatar(id) { const L = LATAR.find(x => x.id === id) || LATAR[0]; return L.img ? `background:url(${L.img}) center/cover` : L.belah ? `background:linear-gradient(180deg,${L.g[0]} 0 62%,${L.g[1]} 62%)` : `background:linear-gradient(180deg,${L.g[0]},${L.g[1]})`; }
      function gambarKanvas() {
        R.kosong(kanvas); kanvas.style.aspectRatio = '1 / ' + RASIO[K.tata];
        TATA[K.tata].forEach(([x, y, w, h], i) => {
          const P = K.panel[i];
          const d = el('div', { class: 'panel-komik' + (i === aktif ? ' aktif' : ''), gaya: `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%;${gayaLatar(P.latar)}` });
          d.addEventListener('pointerdown', e => { if (e.target === d) { aktif = i; pilih = null; gambarKanvas(); gambarAlat(); } });
          P.el.forEach((E, j) => {
            const n = E.t === 'img' ? R.img(E.src, { class: 'el-komik' + (E.bulat ? ' bulat' : '') }) : el('div', { class: 'el-komik balon ' + E.gaya, teks: E.teks });
            n.style.left = E.x + '%'; n.style.top = E.y + '%'; n.style.width = E.w + '%';
            if (pilih && pilih[0] === i && pilih[1] === j) n.classList.add('dipilih');
            let g = null;
            n.addEventListener('pointerdown', e => { e.stopPropagation(); aktif = i; pilih = [i, j]; n.setPointerCapture(e.pointerId); const r = d.getBoundingClientRect(); g = { x: e.clientX, y: e.clientY, ex: E.x, ey: E.y, w: r.width, h: r.height }; kanvas.querySelectorAll('.dipilih').forEach(z => z.classList.remove('dipilih')); n.classList.add('dipilih'); kanvas.querySelectorAll('.panel-komik').forEach((z, k) => z.classList.toggle('aktif', k === i)); gambarAlat(); });
            n.addEventListener('pointermove', e => { if (!g) return; E.x = g.ex + (e.clientX - g.x) / g.w * 100; E.y = g.ey + (e.clientY - g.y) / g.h * 100; n.style.left = E.x + '%'; n.style.top = E.y + '%'; });
            n.addEventListener('pointerup', () => { if (g) { g = null; simpan(); } });
            n.addEventListener('dblclick', () => { if (E.t === 'balon') isian('Ubah teks', E.teks, v => { E.teks = v; semua(); }); });
            d.appendChild(n);
          });
          kanvas.appendChild(d);
        });
      }
      let laciAktif = null;
      function gambarAlat() {
        R.kosong(alat);
        const P = K.panel[aktif], E = pilih ? K.panel[pilih[0]].el[pilih[1]] : null;
        const b = (t, f, akt) => el('button', { class: 'btn-dua' + (akt ? ' aktif' : ''), teks: t, onclick: () => { R.bunyi('klik'); f(); } });
        alat.appendChild(b('🖼️ Latar', () => { laciAktif = laciAktif === 'latar' ? null : 'latar'; gambarAlat(); }, laciAktif === 'latar'));
        alat.appendChild(b('🐱 Tokoh', () => { laciAktif = laciAktif === 'tokoh' ? null : 'tokoh'; gambarAlat(); }, laciAktif === 'tokoh'));
        alat.appendChild(b('💬 Balon', () => isian('Isi balon kata', '', v => { P.el.push({ t: 'balon', gaya: 'bicara', teks: v, x: 8, y: 6, w: 52 }); pilih = [aktif, P.el.length - 1]; semua(); })));
        alat.appendChild(b('📝 Narasi', () => isian('Isi kotak narasi', '', v => { P.el.push({ t: 'balon', gaya: 'narasi', teks: v, x: 4, y: 4, w: 60 }); pilih = [aktif, P.el.length - 1]; semua(); })));
        if (E) {
          alat.appendChild(b('➕', () => { E.w = Math.min(95, E.w * 1.15); semua(); }));
          alat.appendChild(b('➖', () => { E.w = Math.max(10, E.w / 1.15); semua(); }));
          if (E.t === 'balon') {
            alat.appendChild(b('✏️ Teks', () => isian('Ubah teks', E.teks, v => { E.teks = v; semua(); })));
            alat.appendChild(b(E.gaya === 'bicara' ? '💭 Pikir' : E.gaya === 'pikir' ? '📢 Teriak' : E.gaya === 'teriak' ? '📝 Narasi' : '💬 Bicara', () => { E.gaya = { bicara: 'pikir', pikir: 'teriak', teriak: 'narasi', narasi: 'bicara' }[E.gaya]; semua(); }));
          }
          alat.appendChild(b('🗑️', () => { K.panel[pilih[0]].el.splice(pilih[1], 1); pilih = null; semua(); }));
        }
        R.kosong(laci);
        if (laciAktif === 'latar') laci.appendChild(el('div', { class: 'baris' }, LATAR.map(L => el('button', { class: 'contoh-latar' + (L.kunci && !R.punya(L.kunci) ? ' terkunci' : ''), gaya: gayaLatar(L.id), onclick: () => {
          if (L.kunci && !R.punya(L.kunci)) return R.toast('🔒 Buka "' + L.nama + '" di Toko 🛍️');
          P.latar = L.id; semua(); } }, el('span', { teks: (L.kunci && !R.punya(L.kunci) ? '🔒 ' : '') + L.nama })))));
        if (laciAktif === 'tokoh') laci.appendChild(el('div', { class: 'baris' }, TOKOH.map(T => el('button', { class: 'contoh-tokoh' + (T.kunci && !R.punya(T.kunci) ? ' terkunci' : ''), onclick: () => {
          if (T.kunci && !R.punya(T.kunci)) return R.toast('🔒 Buka di Toko 🛍️');
          P.el.push({ t: 'img', src: T.src, bulat: !!T.bulat, x: 30 + Math.random() * 20, y: 40, w: 30 }); pilih = [aktif, P.el.length - 1]; semua(); } }, R.img(T.src)))));
        alat.appendChild(el('button', { class: 'btn', teks: '💾 Simpan gambar', onclick: simpanGambar }));
        alat.appendChild(b('🧹 Baru', () => { if (confirm('Mulai komik baru? Komik sekarang akan dihapus.')) { K = baru(K.tata); pilih = null; semua(); } }));
      }
      function semua() { simpan(); gambarAtas(); gambarKanvas(); gambarAlat(); }
      function isian(judul, awal, ok) {
        const inp = el('textarea', { rows: 3, maxlength: 140 }); inp.value = awal || '';
        const tutup = R.modal([el('h2', { teks: judul }), inp, el('div', { class: 'baris', gaya: 'justify-content:flex-end;margin-top:8px' }, [
          el('button', { class: 'btn-dua', teks: 'Batal', onclick: () => tutup() }), el('button', { class: 'btn', teks: 'OK', onclick: () => { const v = inp.value.trim(); tutup(); if (v) ok(v); } })])]);
        setTimeout(() => inp.focus(), 60);
      }
      // ---------- simpan sebagai gambar ----------
      function bungkusTeks(x, t, lebar) { const kata = t.split(/\s+/), out = []; let br = ''; kata.forEach(k => { const c = br ? br + ' ' + k : k; if (x.measureText(c).width > lebar && br) { out.push(br); br = k; } else br = c; }); if (br) out.push(br); return out; }
      async function simpanGambar() {
        await document.fonts.load('40px "Lilita One"'); await document.fonts.load('30px "Patrick Hand"');
        const W = 1080, kepala = 110, H = Math.round(W * RASIO[K.tata]) + kepala + 50, c = el('canvas', { width: W, height: H }), x = c.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
        x.fillStyle = '#2B2140'; x.font = '56px "Lilita One"'; x.textAlign = 'center'; x.fillText(K.judul, W / 2, 70);
        x.font = '28px "Patrick Hand"'; x.fillText(K.oleh ? 'oleh ' + K.oleh : '', W / 2, 100);
        const tinggi = W * RASIO[K.tata];
        for (let i = 0; i < TATA[K.tata].length; i++) {
          const [px, py, pw, ph] = TATA[K.tata][i], P = K.panel[i];
          const rx = px * W + 10, ry = kepala + py * tinggi + 10, rw = pw * W - 20, rh = ph * tinggi - 20;
          x.save(); x.beginPath(); x.rect(rx, ry, rw, rh); x.clip();
          const L = LATAR.find(z => z.id === P.latar) || LATAR[0];
          if (L.img) { const im = await R.muatGambar(L.img); if (im) { const s = Math.max(rw / im.width, rh / im.height); x.drawImage(im, rx + (rw - im.width * s) / 2, ry + (rh - im.height * s) / 2, im.width * s, im.height * s); } }
          else { const g = x.createLinearGradient(0, ry, 0, ry + rh); if (L.belah) { g.addColorStop(0, L.g[0]); g.addColorStop(.62, L.g[0]); g.addColorStop(.62, L.g[1]); g.addColorStop(1, L.g[1]); } else { g.addColorStop(0, L.g[0]); g.addColorStop(1, L.g[1]); } x.fillStyle = g; x.fillRect(rx, ry, rw, rh); }
          for (const E of P.el) {
            const ex = rx + E.x / 100 * rw, ey = ry + E.y / 100 * rh, ew = E.w / 100 * rw;
            if (E.t === 'img') { const im = await R.muatGambar(E.src); if (im) { const eh = ew * im.height / im.width; if (E.bulat) { x.save(); x.beginPath(); x.arc(ex + ew / 2, ey + eh / 2, ew / 2, 0, 7); x.clip(); x.drawImage(im, ex, ey, ew, eh); x.restore(); } else x.drawImage(im, ex, ey, ew, eh); } }
            else {
              const fs = Math.max(20, Math.min(34, rw / 16)); x.font = (E.gaya === 'teriak' ? 'bold ' : '') + fs + 'px "Patrick Hand"';
              const brs = bungkusTeks(x, E.teks, ew - 24), eh = brs.length * fs * 1.15 + 20;
              x.fillStyle = E.gaya === 'narasi' ? '#FFF6D0' : '#fff'; x.strokeStyle = '#2B2140'; x.lineWidth = 3;
              x.beginPath();
              if (E.gaya === 'narasi') x.rect(ex, ey, ew, eh); else x.roundRect(ex, ey, ew, eh, E.gaya === 'pikir' ? eh / 2 : 18);
              x.fill(); x.stroke();
              if (E.gaya === 'bicara' || E.gaya === 'teriak') { x.beginPath(); x.moveTo(ex + ew * .25, ey + eh - 2); x.lineTo(ex + ew * .2, ey + eh + 22); x.lineTo(ex + ew * .38, ey + eh - 2); x.fill(); x.stroke(); x.fillRect(ex + ew * .25 + 2, ey + eh - 5, ew * .13 - 4, 6); }
              if (E.gaya === 'pikir') { [[.25, 14, 9], [.2, 30, 6]].forEach(([fx, dy, r]) => { x.beginPath(); x.arc(ex + ew * fx, ey + eh + dy, r, 0, 7); x.fill(); x.stroke(); }); }
              x.fillStyle = '#2B2140'; x.textAlign = 'center'; brs.forEach((b, k) => x.fillText(b, ex + ew / 2, ey + 12 + fs * (k + .9) * 1.15 - fs * .15));
            }
          }
          x.restore(); x.strokeStyle = '#2B2140'; x.lineWidth = 6; x.strokeRect(rx, ry, rw, rh);
        }
        x.font = '24px "Patrick Hand"'; x.fillStyle = '#8B8398'; x.textAlign = 'right'; x.fillText('Dibuat di Ruang @littlefindsbylia', W - 20, H - 16);
        R.unduhKanvas(c, (K.judul || 'komik').replace(/[^a-z0-9]+/gi, '-') + '.png');
        R.catat('komik'); R.tambahKoin(5); R.toast('💾 Komik tersimpan! +5 🪙'); R.cekLencana();
      }
      if (!K.oleh) isian('Siapa nama komikusnya?', '', v => { K.oleh = v; semua(); });
      semua();
      R.pakrt('Pilih panel, tambahkan latar, tokoh, dan balon kata. Geser untuk memindahkan!');
    }
  };
})(window.R);
