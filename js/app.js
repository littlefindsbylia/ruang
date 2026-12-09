/* Ruang @littlefindsbylia · aplikasi: lobi, peta level, toko, lencana, batas waktu, pojok orang tua */
(function (R) {
  'use strict';
  const el = R.el;
  R.mesin = R.mesin || {};
  const URUT = ['kafe', 'butik', 'balap', 'detektif', 'kata', 'robot', 'juragan', 'komik'];
  const app = () => document.getElementById('aplikasi');
  let bersih = [];
  const cacheLevel = {};
  async function muatLevel(id) {
    if (cacheLevel[id]) return cacheLevel[id];
    try { const r = await fetch('level/' + id + '.json', { cache: 'no-cache' }); cacheLevel[id] = await r.json(); } catch (e) { cacheLevel[id] = { level: [] }; }
    return cacheLevel[id];
  }
  R.muatLevel = muatLevel;
  const bersihkan = () => { bersih.forEach(f => { try { f(); } catch (e) {} }); bersih = []; };
  R.segarKoin = () => document.querySelectorAll('.koin-ku').forEach(k => k.textContent = '🪙 ' + R.data.koin);

  function kerangka(bilah, isi, warna) {
    bersihkan();
    const a = R.kosong(app());
    a.style.setProperty('--w1', (warna && warna[0]) || '#3B2A6B'); a.style.setProperty('--w2', (warna && warna[1]) || '#6A4FB3');
    a.appendChild(el('div', { class: 'layar' }, [bilah, isi]));
    a.appendChild(el('div', { class: 'tanda-air', teks: 'Ruang @littlefindsbylia' }));
  }
  const pilKoin = () => el('div', { class: 'pil koin-ku', teks: '🪙 ' + R.data.koin });
  const tombol = (teks, f, judul) => el('button', { class: 'bulat', teks, title: judul || '', onclick: () => { R.bunyi('klik'); f(); } });

  // ---------- lobi ----------
  function lobi(sapa) {
    const bilah = el('div', { class: 'bilah' }, [tombol('🏆', lencana, 'Lencana'), tombol('🛍️', toko, 'Toko'), el('div', { class: 'tengah' }), pilKoin(), tombol('👪', () => R.gerbang(ortu), 'Orang tua')]);
    const g = el('div', { class: 'gulir' });
    g.appendChild(el('div', { class: 'kepala' }, [el('h1', { teks: 'Ruang' }), el('p', { teks: '@littlefindsbylia' })]));
    g.appendChild(el('div', { class: 'grid-main' }, URUT.filter(id => R.mesin[id]).map(id => {
      const m = R.mesin[id], b = R.totalBintang(id);
      return el('button', { class: 'kartu-main', gaya: `background:linear-gradient(150deg,${m.warna[1]},${m.warna[0]})`, onclick: () => { R.bunyi('klik'); bukaPermainan(id); } }, [
        el('div', { class: 'ikon-besar' }, m.ikonGambar ? R.img(m.ikonGambar) : m.ikon),
        el('b', { teks: m.nama }), el('span', { teks: m.ket }), b ? el('span', { class: 'lencana-kecil', teks: '⭐ ' + b }) : null
      ]);
    })));
    kerangka(bilah, g);
    if (sapa) setTimeout(() => R.pakrt('Selamat datang di Ruang! Mau main apa hari ini?'), 500);
  }
  R.keLobi = lobi;

  // ---------- peta level ----------
  async function bukaPermainan(id) {
    const m = R.mesin[id];
    if (waktuHabis()) return istirahat();
    R.catat('main_' + id);
    if (!m.punyaLevel) return mulai(id, null, 0, await muatLevel(id));
    const data = await muatLevel(id);
    const bilah = el('div', { class: 'bilah' }, [tombol('⬅️', lobi), el('div', { class: 'tengah', teks: m.nama }), pilKoin()]);
    const g = el('div', { class: 'gulir' });
    g.appendChild(el('p', { class: 'subjudul', teks: m.petunjuk || m.ket }));
    if (m.mode) g.appendChild(el('div', { class: 'baris-mode' }, m.mode.map(md => el('button', { class: 'btn', onclick: () => { R.bunyi('klik'); mulai(id, md, -1, data); } }, md.nama))));
    const lv = data.level || [];
    const peta = el('div', { class: 'peta' });
    lv.forEach((L, i) => {
      const terbuka = i === 0 || R.bintangLevel(id, i) > 0 || R.bintangLevel(id, i + 1) > 0;
      const b = R.bintangLevel(id, i + 1);
      peta.appendChild(el('button', { class: 'titik-level' + (terbuka ? '' : ' kunci') + (L.bos ? ' bos' : ''), disabled: !terbuka, onclick: () => { R.bunyi('klik'); mulai(id, L, i + 1, data); } }, [
        el('b', { teks: terbuka ? (L.bos ? '👑' : i + 1) : '🔒' }), el('span', { teks: b ? '⭐'.repeat(b) : (L.judul || '') })]));
    });
    g.appendChild(peta);
    if (data.musim) g.appendChild(el('p', { class: 'subjudul kecil', teks: data.musim }));
    kerangka(bilah, g, m.warna);
  }

  // ---------- layar main ----------
  function mulai(id, level, nomor, data) {
    if (waktuHabis()) return istirahat();
    const m = R.mesin[id];
    const judul = el('div', { class: 'tengah', teks: level && level.judul ? level.judul : m.nama });
    const skor = el('div', { class: 'pil', teks: '' });
    const kembali = () => m.punyaLevel ? bukaPermainan(id) : lobi();
    const bilah = el('div', { class: 'bilah' }, [tombol('⬅️', kembali), judul, skor, tombol('🔄', () => mulai(id, level, nomor, data))]);
    const panggung = el('div', { class: 'panggung' });
    kerangka(bilah, panggung, m.warna);
    const api = {
      panggung, level, nomor, data, mode: level && level.id ? level.id : null,
      judul: t => { judul.textContent = t; }, skor: t => { skor.textContent = t; },
      bersih: f => bersih.push(f),
      selesai: (bintang, koin, pesan) => akhir(id, level, nomor, data, bintang, koin, pesan),
      keluar: kembali
    };
    try { m.mulai(api); } catch (e) { console.error(e); R.toast('Ups, permainan ini sedang bermasalah.'); }
  }
  function akhir(id, level, nomor, data, bintang, koin, pesan) {
    bintang = Math.max(0, Math.min(3, bintang | 0)); koin = Math.max(0, koin | 0);
    const kunci = id + ':' + nomor, lama = nomor > 0 ? (R.data.bintang[kunci] || 0) : 0;
    if (nomor > 0 && bintang > lama) R.data.bintang[kunci] = bintang;
    if (koin) R.data.koin += koin;
    R.simpanData(); R.cekLencana();
    if (bintang > 0) { R.bunyi('menang'); R.konfeti(); } else R.bunyi('kalah');
    const ada = nomor > 0 && data && data.level && nomor < data.level.length;
    const isi = [
      el('div', { class: 'tengah bintang-akhir', teks: bintang ? '⭐'.repeat(bintang) + '☆'.repeat(3 - bintang) : '😿' }),
      el('h2', { class: 'tengah', teks: bintang ? 'Berhasil!' : 'Belum berhasil' }),
      pesan ? el('p', { class: 'tengah', teks: pesan }) : null,
      koin ? el('p', { class: 'tengah judul', gaya: 'font-size:24px', teks: '+' + koin + ' 🪙' }) : null,
      el('div', { class: 'baris', gaya: 'justify-content:center;margin-top:10px' }, [
        el('button', { class: 'btn-dua', teks: 'Peta', onclick: () => { tutup(); R.mesin[id].punyaLevel ? bukaPermainan(id) : lobi(); } }),
        el('button', { class: 'btn-dua', teks: 'Ulangi', onclick: () => { tutup(); mulai(id, level, nomor, data); } }),
        bintang && ada ? el('button', { class: 'btn', teks: 'Lanjut ›', onclick: () => { tutup(); mulai(id, data.level[nomor], nomor + 1, data); } }) : null
      ])
    ];
    const tutup = R.modal(isi, { lepas: false });
  }

  // ---------- toko ----------
  async function toko() {
    const d = await muatLevel('toko'), daftar = d.barang || [];
    const kelompok = [['balap', '🏎️ Garasi Balapan'], ['butik', '👗 Lemari Butik'], ['komik', '🎨 Studio Komik'], ['kafe', '🍳 Dapur Kafe']];
    const isi = [el('h2', { teks: '🛍️ Toko Ruang' }), el('p', { teks: 'Tukar koin dari permainan dengan barang baru. Koinmu: ' }, el('b', { class: 'koin-ku', teks: '🪙 ' + R.data.koin }))];
    kelompok.forEach(([g, n]) => {
      const b = daftar.filter(x => x.game === g); if (!b.length) return;
      isi.push(el('h3', { teks: n }));
      isi.push(el('div', { class: 'grid-toko' }, b.map(x => {
        const punya = R.punya(x.id);
        const kartu = el('button', { class: 'barang' + (punya ? ' punya' : ''), onclick: () => {
          if (R.punya(x.id)) return;
          if (R.beli(x.id, x.harga)) { R.bunyi('koin'); R.toast('🎁 ' + x.nama + ' sudah jadi milikmu!'); kartu.classList.add('punya'); kartu.querySelector('.harga').textContent = '✓ Milikmu'; }
          else { R.bunyi('salah'); R.toast('Koinmu belum cukup. Ayo main lagi!'); }
        } }, [x.warna ? el('div', { class: 'contoh-warna', gaya: 'background:' + x.warna }) : R.img(x.ikon || 'hadiah'), el('b', { teks: x.nama }), el('span', { class: 'harga', teks: punya ? '✓ Milikmu' : '🪙 ' + x.harga })]);
        return kartu;
      })));
    });
    const tutup = R.modal(isi.concat([el('div', { class: 'tengah', gaya: 'margin-top:12px' }, el('button', { class: 'btn', teks: 'Tutup', onclick: () => tutup() }))]), { lebar: true });
  }

  // ---------- lencana ----------
  function lencana() {
    const isi = [el('h2', { teks: '🏆 Lencana' }), el('p', { teks: 'Total bintang: ' + R.totalBintang() + ' · Koin: ' + R.data.koin })];
    isi.push(el('div', { class: 'grid-lencana' }, R.LENCANA.map(([id, ik, nama, ket]) => el('div', { class: 'lencana' + (R.data.lencana[id] ? '' : ' belum') }, [el('div', { class: 'ik', teks: ik }), el('b', { teks: nama }), el('span', { teks: ket })]))));
    const tutup = R.modal(isi.concat([el('div', { class: 'tengah', gaya: 'margin-top:12px' }, el('button', { class: 'btn', teks: 'Tutup', onclick: () => tutup() }))]), { lebar: true });
  }

  // ---------- batas waktu ----------
  const hari = () => new Date().toISOString().slice(0, 10);
  const catatanWaktu = () => { const w = R.simpan.ambil('waktu', {}); return w.hari === hari() ? w : { hari: hari(), detik: 0, tambah: 0 }; };
  function waktuHabis() { const b = +R.atur.batas; if (!b) return false; const w = catatanWaktu(); return w.detik >= (b + (w.tambah || 0)) * 60; }
  let mIstirahat = null;
  function istirahat() {
    if (mIstirahat) return; bersihkan(); lobi();
    mIstirahat = R.modal([el('div', { class: 'tengah', gaya: 'font-size:60px', teks: '😴' }), el('h2', { class: 'tengah', teks: 'Waktunya istirahat!' }),
      el('p', { class: 'tengah', teks: 'Jatah main hari ini sudah habis. Sampai jumpa besok!' }),
      el('div', { class: 'tengah' }, el('button', { class: 'btn-dua', teks: '👪 Tambah 15 menit (orang tua)', onclick: () => R.gerbang(() => { const w = catatanWaktu(); w.tambah = (w.tambah || 0) + 15; R.simpan.taruh('waktu', w); const m = mIstirahat; mIstirahat = null; m(); }) }))], { lepas: false });
  }
  setInterval(() => { if (document.hidden || !+R.atur.batas) return; const w = catatanWaktu(); w.detik += 10; R.simpan.taruh('waktu', w); if (waktuHabis()) istirahat(); }, 10000);

  // ---------- orang tua ----------
  function ortu() {
    const batas = el('select', { onchange: e => { R.atur.batas = +e.target.value; R.simpanAtur(); } }, [[0, 'Tanpa batas'], [30, '30 menit per hari'], [45, '45 menit per hari'], [60, '60 menit per hari'], [90, '90 menit per hari']].map(([v, n]) => el('option', { value: v, teks: n })));
    batas.value = String(R.atur.batas || 0);
    const suara = el('select', { onchange: e => { R.atur.suara = e.target.value === '1'; R.simpanAtur(); } }, [el('option', { value: '1', teks: 'Bunyi menyala' }), el('option', { value: '0', teks: 'Bunyi mati' })]);
    suara.value = R.atur.suara ? '1' : '0';
    const w = catatanWaktu();
    const tutup = R.modal([el('h2', { teks: '👪 Pojok Orang Tua' }),
      el('h3', { teks: 'Batas waktu main' }), batas, el('p', { class: 'kecil', teks: 'Sudah main hari ini: ' + Math.floor(w.detik / 60) + ' menit.' }),
      el('h3', { teks: 'Bunyi' }), suara,
      el('h3', { teks: 'Pasang di HP' }), el('p', { teks: 'Android: menu ⋮ Chrome › Tambahkan ke layar utama. iPhone: Safari › Bagikan › Tambahkan ke Layar Utama. Setelah dibuka sekali, bisa dimainkan tanpa internet.' }),
      el('h3', { teks: 'Privasi' }), el('p', { teks: 'Tanpa iklan, tanpa akun. Kemajuan, koin, dan lencana hanya tersimpan di HP ini.' }),
      el('h3', { teks: 'Atur ulang' }),
      el('button', { class: 'btn-dua', teks: 'Hapus semua kemajuan di HP ini', onclick: () => { if (confirm('Semua bintang, koin, barang, dan lencana akan hilang. Lanjut?')) { R.simpan.hapus('data'); location.reload(); } } }),
      el('div', { class: 'tengah', gaya: 'margin-top:14px' }, el('button', { class: 'btn', teks: 'Tutup', onclick: () => tutup() }))]);
  }

  document.addEventListener('DOMContentLoaded', () => {
    lobi(true); R.cekLencana();
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
    if (waktuHabis()) istirahat();
  });
})(window.R);
