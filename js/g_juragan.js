/* Ruang · Juragan Warung: belanja stok, atur harga, buka warung, raih untung */
(function (R) {
  'use strict';
  const el = R.el;
  R.mesin = R.mesin || {};
  const CUACA = { panas: ['☀️', 'Cerah & panas'], hujan: ['🌧️', 'Hujan'], mendung: ['⛅', 'Berawan'] };
  const HARGA = { murah: [.85, 1.35, 'Murah'], normal: [1, 1, 'Normal'], mahal: [1.25, .6, 'Mahal'] };
  R.mesin.juragan = {
    nama: 'Juragan Warung', ikon: '🏪', ikonGambar: 'toko', ket: 'Kelola warung, cari untung', warna: ['#B45309', '#FCD34D'], punyaLevel: true,
    petunjuk: 'Setiap hari: belanja stok, atur harga, buka warung. Capai target untung di akhir minggu!',
    mulai(api) {
      const L = api.level, data = api.data, barang = (data.barang || []).filter(b => L.barang.includes(b.id));
      const acak = R.benih('juragan' + api.nomor + ':' + Date.now());
      let hari = 1, saldo = L.modal, stok = {}, harga = {}, riwayat = [];
      barang.forEach(b => { stok[b.id] = 0; harga[b.id] = 'normal'; });
      const rencana = []; for (let i = 0; i < L.hari; i++) {
        const r = acak(); const cuaca = r < .45 ? 'panas' : r < .75 ? 'mendung' : 'hujan';
        const ev = (L.acara || []).find(a => a.hari === i + 1);
        rencana.push({ cuaca, acara: ev || null });
      }
      const p = R.kosong(api.panggung);
      const muatHari = () => {
        const H = rencana[hari - 1];
        api.skor('Hari ' + hari + '/' + L.hari);
        R.kosong(p);
        p.appendChild(el('div', { class: 'papan-kartu' }, [
          el('div', { class: 'baris', gaya: 'justify-content:space-between' }, [el('b', { class: 'judul', gaya: 'font-size:20px', teks: 'Hari ' + hari + ' · ' + CUACA[H.cuaca][0] + ' ' + CUACA[H.cuaca][1] }), el('b', { class: 'saldo', teks: 'Kas: ' + R.rp(saldo) })]),
          H.acara ? el('p', { class: 'acara', teks: '📣 ' + H.acara.teks }) : null,
          el('p', { class: 'kecil', teks: 'Target untung minggu ini: ' + R.rp(L.target) + ' · Untung sejauh ini: ' + R.rp(saldo - L.modal) })
        ]));
        const tabel = el('div', { class: 'tabel-warung' });
        barang.forEach(b => {
          const qty = el('b', { class: 'qty', teks: stok[b.id] });
          const pilihH = el('div', { class: 'baris' }, Object.keys(HARGA).map(k => el('button', { class: 'btn-dua kecil-b' + (harga[b.id] === k ? ' aktif' : ''), teks: HARGA[k][2] + ' ' + R.rp(Math.round(b.jual * HARGA[k][0] / 500) * 500), onclick: e => { harga[b.id] = k; [...e.target.parentNode.children].forEach(x => x.classList.remove('aktif')); e.target.classList.add('aktif'); R.bunyi('klik'); } })));
          const beli = n => () => { const biaya = b.modal * n; if (n > 0 && saldo < biaya) return R.toast('Kas tidak cukup!'); if (n < 0 && stok[b.id] < -n) return; saldo -= biaya; stok[b.id] += n; qty.textContent = stok[b.id]; p.querySelector('.saldo').textContent = 'Kas: ' + R.rp(saldo); R.bunyi('koin'); };
          tabel.appendChild(el('div', { class: 'baris-warung' }, [
            R.img(b.img), el('div', { class: 'info-b' }, [el('b', { teks: b.nama }), el('span', { class: 'kecil', teks: 'Modal ' + R.rp(b.modal) + (b.basi ? ' · tidak tahan lama' : '') })]),
            el('div', { class: 'baris' }, [el('button', { class: 'btn-dua kecil-b', teks: '−5', onclick: beli(-5) }), qty, el('button', { class: 'btn-dua kecil-b', teks: '+5', onclick: beli(5) })]),
            pilihH]));
        });
        p.appendChild(tabel);
        p.appendChild(el('button', { class: 'btn', gaya: 'margin-top:10px', teks: '🏪 Buka warung!', onclick: buka }));
      };
      async function buka() {
        const H = rencana[hari - 1];
        R.kosong(p);
        const jalan = el('div', { class: 'jalan-warung' }, [R.img('toko', { class: 'toko-besar' })]);
        const log = el('div', { class: 'log-warung' });
        p.appendChild(jalan); p.appendChild(log);
        let pendapatan = 0; const terjual = {};
        const permintaan = barang.map(b => {
          let d = b.laku * (b.cuaca && b.cuaca[H.cuaca] || 1) * HARGA[harga[b.id]][1];
          if (H.acara && H.acara.kali && (!H.acara.barang || H.acara.barang.includes(b.id))) d *= H.acara.kali;
          return { b, d: Math.max(0, Math.round(d * (.8 + acak() * .4))) };
        });
        const total = permintaan.reduce((a, x) => a + x.d, 0) || 1;
        for (let i = 0; i < Math.min(14, total); i++) {
          const o = R.img('aset/warga/' + R.satu(['dodo', 'tata', 'pipit', 'bu_tagih', 'mbah_kapan', 'bu_sigap', 'pak_irit']) + '.webp', { class: 'pembeli' });
          jalan.appendChild(o); setTimeout(() => o.remove(), 1500);
          await R.tunggu(260);
        }
        permintaan.forEach(({ b, d }) => {
          const jual = Math.min(d, stok[b.id]), hargaJ = Math.round(b.jual * HARGA[harga[b.id]][0] / 500) * 500;
          stok[b.id] -= jual; terjual[b.id] = { jual, minta: d, uang: jual * hargaJ }; pendapatan += jual * hargaJ;
        });
        saldo += pendapatan;
        const basi = barang.filter(b => b.basi && stok[b.id] > 0).map(b => { const n = stok[b.id]; stok[b.id] = 0; return b.nama + ' (' + n + ')'; });
        riwayat.push(pendapatan); R.bunyi('koin');
        R.kosong(p);
        p.appendChild(el('div', { class: 'papan-kartu' }, [el('h3', { class: 'judul', gaya: 'margin:0 0 6px', teks: '📒 Laporan hari ' + hari }),
          ...barang.map(b => { const t = terjual[b.id]; return el('div', { class: 'baris-lap' }, [R.img(b.img), el('span', { teks: b.nama + ': terjual ' + t.jual + (t.minta > t.jual ? ' (pembeli mau ' + t.minta + ', stok habis!)' : '') }), el('b', { teks: R.rp(t.uang) })]); }),
          basi.length ? el('p', { class: 'acara', teks: '🗑️ Basi dan dibuang: ' + basi.join(', ') }) : null,
          el('p', { teks: 'Pendapatan hari ini: ' + R.rp(pendapatan) }), el('p', { teks: 'Kas sekarang: ' + R.rp(saldo) + ' · Untung total: ' + R.rp(saldo - L.modal + nilaiStok()) })]));
        hari++;
        if (hari > L.hari) {
          const untung = saldo - L.modal + nilaiStok(), b = untung >= L.target * 1.8 ? 3 : untung >= L.target * 1.4 ? 2 : untung >= L.target ? 1 : 0;
          p.appendChild(el('button', { class: 'btn', gaya: 'margin-top:10px', teks: 'Tutup buku minggu ini', onclick: () => api.selesai(b, b * 12, 'Untung minggu ini ' + R.rp(untung) + ' (target ' + R.rp(L.target) + ').') }));
        } else p.appendChild(el('button', { class: 'btn', gaya: 'margin-top:10px', teks: 'Lanjut ke hari ' + hari + ' ›', onclick: muatHari }));
        if (pendapatan === 0) R.pakrt('Tidak ada yang terjual. Cek stok dan harganya, ya!');
      }
      const nilaiStok = () => barang.reduce((a, b) => a + (b.basi ? 0 : stok[b.id] * b.modal), 0);
      muatHari();
      R.pakrt(L.pesan || 'Selamat jadi juragan! Belanja stok dulu sebelum buka.');
    }
  };
})(window.R);
