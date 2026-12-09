/* Ruang · Kata Kos: tebak kata rahasia (4–6 huruf) dalam 6 kesempatan */
(function (R) {
  'use strict';
  const el = R.el;
  R.mesin = R.mesin || {};
  R.mesin.kata = {
    nama: 'Kata Kos', ikon: '🔤', ket: 'Tebak kata rahasia dalam 6 kali', warna: ['#047857', '#6EE7B7'], punyaLevel: true,
    petunjuk: '🟩 huruf benar di tempat benar · 🟨 hurufnya ada tapi tempatnya salah · ⬜ tidak ada.',
    mode: [{ id: 'harian', nama: '📅 Tantangan Harian', judul: 'Tantangan Harian' }],
    mulai(api) {
      const harian = api.level && api.level.id === 'harian';
      let jawab;
      if (harian) {
        const pool = api.data.harian || [], hari = new Date().toISOString().slice(0, 10), acak = R.benih('kata' + hari);
        jawab = pool[Math.floor(acak() * pool.length)] || 'RUMAH';
        if (R.simpan.ambil('harian', '') === hari) { R.pakrt('Tantangan hari ini sudah kamu selesaikan. Datang lagi besok!'); }
      } else jawab = api.level.kata;
      jawab = jawab.toUpperCase();
      const P = jawab.length, MAKS = 6;
      let baris = 0, ketik = '', selesai = false;
      const status = {};
      const p = R.kosong(api.panggung);
      const papan = el('div', { class: 'papan-kata', gaya: `grid-template-columns:repeat(${P},1fr);max-width:${P * 58}px` });
      const sel = [];
      for (let i = 0; i < MAKS * P; i++) { const d = el('div', { class: 'sel-kata' }); sel.push(d); papan.appendChild(d); }
      p.appendChild(el('p', { class: 'subjudul', teks: (harian ? 'Kata hari ini · ' : '') + P + ' huruf' + (api.level && api.level.petunjuk ? ' · Petunjuk: ' + api.level.petunjuk : '') }));
      p.appendChild(papan);
      const kb = el('div', { class: 'keyboard' });
      const tombol = {};
      ['QWERTYUIOP', 'ASDFGHJKL', '⌫ZXCVBNM✓'].forEach(r => kb.appendChild(el('div', { class: 'baris-kb' }, [...r].map(h => {
        const b = el('button', { class: 'tuts-kb' + (h === '✓' || h === '⌫' ? ' lebar' : ''), teks: h, onclick: () => tekan(h) });
        if (/[A-Z]/.test(h)) tombol[h] = b; return b;
      }))));
      p.appendChild(kb);
      const ketikFisik = e => { if (e.key === 'Enter') tekan('✓'); else if (e.key === 'Backspace') tekan('⌫'); else if (/^[a-z]$/i.test(e.key)) tekan(e.key.toUpperCase()); };
      addEventListener('keydown', ketikFisik); api.bersih(() => removeEventListener('keydown', ketikFisik));
      function gambarBaris() { for (let i = 0; i < P; i++) sel[baris * P + i].textContent = ketik[i] || ''; }
      function tekan(h) {
        if (selesai) return;
        if (h === '⌫') { ketik = ketik.slice(0, -1); gambarBaris(); return; }
        if (h === '✓') { if (ketik.length < P) { R.toast('Kurang huruf!'); goyang(); return; } periksa(); return; }
        if (ketik.length < P) { ketik += h; R.bunyi('klik'); gambarBaris(); }
      }
      function goyang() { for (let i = 0; i < P; i++) { const s = sel[baris * P + i]; s.classList.add('goyang'); setTimeout(() => s.classList.remove('goyang'), 350); } }
      function periksa() {
        const hasil = new Array(P).fill('abu'), sisa = {};
        for (let i = 0; i < P; i++) { if (ketik[i] === jawab[i]) hasil[i] = 'hijau'; else sisa[jawab[i]] = (sisa[jawab[i]] || 0) + 1; }
        for (let i = 0; i < P; i++) if (hasil[i] !== 'hijau' && sisa[ketik[i]]) { hasil[i] = 'kuning'; sisa[ketik[i]]--; }
        const PR = { abu: 0, kuning: 1, hijau: 2 };
        hasil.forEach((w, i) => {
          const s = sel[baris * P + i]; setTimeout(() => { s.classList.add(w, 'balik'); R.bunyi(w === 'hijau' ? 'pop' : 'klik'); }, i * 180);
          const h = ketik[i]; if (!status[h] || PR[w] > PR[status[h]]) status[h] = w;
        });
        setTimeout(() => { Object.keys(status).forEach(h => { tombol[h].className = 'tuts-kb ' + status[h]; }); }, P * 180);
        const menang = ketik === jawab; baris++; ketik = '';
        setTimeout(() => {
          if (menang) {
            selesai = true; const b = baris <= 3 ? 3 : baris <= 5 ? 2 : 1;
            if (harian) { if (R.simpan.ambil('harian', '') !== new Date().toISOString().slice(0, 10)) { R.simpan.taruh('harian', new Date().toISOString().slice(0, 10)); R.catat('harian'); api.selesai(b, b * 6, 'Kata hari ini: ' + jawab + ' (' + baris + ' tebakan).'); } else api.selesai(b, 0, 'Kata hari ini: ' + jawab + '. Koin harian sudah diambil.'); }
            else api.selesai(b, b * 5, 'Kamu menebak ' + jawab + ' dalam ' + baris + ' kali!');
          } else if (baris >= MAKS) { selesai = true; api.selesai(0, 1, 'Jawabannya: ' + jawab + '. Coba lagi!'); }
        }, P * 180 + 300);
      }
    }
  };
})(window.R);
