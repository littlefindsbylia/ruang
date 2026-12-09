/* Ruang · Detektif Pak RT: periksa TKP, dengar saksi, tunjuk pelakunya */
(function (R) {
  'use strict';
  const el = R.el;
  R.mesin = R.mesin || {};
  const NAMA = { dodo: 'Dodo', tata: 'Tata', pipit: 'Pipit', bu_tagih: 'Bu Tagih', mbah_kapan: 'Mbah Kapan', bu_sigap: 'Bu Sigap', pak_irit: 'Pak Irit', semua: 'Semua warga' };
  R.mesin.detektif = {
    nama: 'Detektif Pak RT', ikon: '🔍', ikonGambar: 'kaca_pembesar', ket: 'Pecahkan kasus misteri di kos', warna: ['#334155', '#94A3B8'], punyaLevel: true,
    petunjuk: 'Baca kasusnya, periksa tempat kejadian, dengarkan saksi, lalu tunjuk pelakunya.',
    mulai(api) {
      const K = api.level;
      const temu = new Set(), diperiksa = new Set(); let salah = 0, tab = 'kasus';
      const p = R.kosong(api.panggung);
      const tabs = el('div', { class: 'baris-mode' }), isi = el('div', { class: 'papan-kartu kasus' });
      p.appendChild(tabs); p.appendChild(isi);
      const tuduh = el('button', { class: 'btn', gaya: 'margin-top:10px', teks: '👉 Tunjuk pelaku', onclick: bukaTuduh });
      p.appendChild(tuduh);
      const jumlahPetunjuk = K.tkp.filter(t => t.petunjuk).length;
      function gambar() {
        R.kosong(tabs);
        [['kasus', '📜 Kasus'], ['tkp', '🔎 Periksa'], ['saksi', '🗣️ Saksi'], ['catatan', '📒 Catatan (' + temu.size + '/' + jumlahPetunjuk + ')']].forEach(([k, n]) =>
          tabs.appendChild(el('button', { class: 'btn-dua' + (tab === k ? ' aktif' : ''), teks: n, onclick: () => { tab = k; R.bunyi('klik'); gambar(); } })));
        R.kosong(isi);
        if (tab === 'kasus') {
          isi.appendChild(el('h3', { class: 'judul', gaya: 'margin:0 0 6px;font-size:22px', teks: '🔍 ' + K.judul }));
          K.cerita.split('\n').forEach(par => isi.appendChild(el('p', { teks: par })));
          isi.appendChild(el('p', { class: 'kecil', teks: 'Tersangka: ' + K.saksi.map(s => NAMA[s.id]).join(', ') + '.' }));
        } else if (tab === 'tkp') {
          isi.appendChild(el('p', { class: 'kecil', teks: 'Ketuk benda untuk memeriksanya.' }));
          isi.appendChild(el('div', { class: 'grid-tkp' }, K.tkp.map((t, i) => el('button', { class: 'benda-tkp' + (diperiksa.has(i) ? (t.petunjuk ? ' ketemu' : ' kosong') : ''), onclick: () => {
            diperiksa.add(i);
            if (t.petunjuk) { if (!temu.has(i)) { temu.add(i); R.bunyi('benar'); R.toast('📒 Petunjuk baru dicatat!'); } R.modal([el('h2', { teks: '🔎 ' + t.nama }), el('p', { teks: t.petunjuk })]); }
            else { R.bunyi('klik'); R.toast(t.biasa || 'Tidak ada yang aneh di sini.'); }
            gambar();
          } }, [R.img(t.ikon), el('span', { teks: t.nama })]))));
        } else if (tab === 'saksi') {
          isi.appendChild(el('div', { class: 'grid-saksi' }, K.saksi.map(s => el('button', { class: 'kartu-saksi', onclick: () => {
            R.bunyi('klik'); R.modal([el('div', { class: 'baris' }, [R.img('aset/warga/' + s.id + '.webp', { class: 'wajah-besar' }), el('h2', { teks: NAMA[s.id] })]), el('p', { teks: '“' + s.kata + '”' })]);
          } }, [R.img('aset/warga/' + s.id + '.webp', { class: 'wajah' }), el('b', { teks: NAMA[s.id] })]))));
        } else {
          if (!temu.size) isi.appendChild(el('p', { teks: 'Belum ada petunjuk. Periksa tempat kejadian dulu!' }));
          [...temu].forEach(i => isi.appendChild(el('div', { class: 'catatan' }, [R.img(K.tkp[i].ikon), el('div', {}, [el('b', { teks: K.tkp[i].nama }), el('div', { teks: K.tkp[i].petunjuk })])])));
        }
      }
      function bukaTuduh() {
        const minimal = K.minimal || Math.min(2, jumlahPetunjuk);
        if (temu.size < minimal) { R.pakrt('Petunjuknya belum cukup. Periksa lagi tempat kejadiannya.'); return; }
        const pilihan = K.saksi.map(s => s.id).concat(K.bolehSemua ? ['semua'] : []);
        const tutup = R.modal([el('h2', { teks: 'Siapa pelakunya?' }), el('div', { class: 'grid-saksi' }, pilihan.map(id => el('button', { class: 'kartu-saksi', onclick: () => {
          tutup();
          if (id === K.pelaku) {
            const b = salah === 0 ? 3 : salah === 1 ? 2 : 1;
            R.modal([el('h2', { teks: '🎉 Kasus terpecahkan!' }), el('p', { teks: K.penjelasan })], { tutup: () => api.selesai(b, b * 10, 'Pelakunya ' + NAMA[id] + '!') });
          } else { salah++; R.bunyi('salah'); R.pakrt(salah === 1 ? 'Bukan dia. Baca lagi catatanmu dan keterangan saksi!' : (K.bantuan || 'Perhatikan petunjuk yang tidak cocok dengan keterangan saksi.'), 5000); }
        } }, [id === 'semua' ? el('div', { class: 'wajah', gaya: 'font-size:40px;display:grid;place-items:center', teks: '👨‍👩‍👧‍👦' }) : R.img('aset/warga/' + id + '.webp', { class: 'wajah' }), el('b', { teks: NAMA[id] })])))]);
      }
      gambar();
      R.pakrt('Kasus baru! Baca ceritanya dulu, ya.');
    }
  };
})(window.R);
