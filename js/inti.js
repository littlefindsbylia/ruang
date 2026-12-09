/* Ruang @littlefindsbylia · inti: DOM, acak, simpanan, bunyi, gumam Pak RT, modal, koin & lencana */
window.R = window.R || {};
(function (R) {
  'use strict';
  R.el = function (tag, atr, isi) {
    const e = document.createElement(tag);
    for (const k in (atr || {})) {
      const v = atr[k]; if (v == null || v === false) continue;
      if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k === 'teks') e.textContent = v;
      else if (k === 'gaya') e.style.cssText = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    [].concat(isi == null ? [] : isi).forEach(c => { if (c != null && c !== false) e.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c))); });
    return e;
  };
  R.kosong = e => { while (e.firstChild) e.removeChild(e.firstChild); return e; };
  R.acak = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  R.ambil = (a, n) => R.acak(a).slice(0, n);
  R.satu = a => a[Math.floor(Math.random() * a.length)];
  R.antara = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  R.tunggu = ms => new Promise(r => setTimeout(r, ms));
  R.emoji = id => id && id.includes('/') ? id : 'aset/emoji/' + id + '.webp';
  R.img = (src, atr) => R.el('img', Object.assign({ src: R.emoji(src), alt: '', draggable: 'false' }, atr || {}));
  R.rp = n => 'Rp' + Math.round(n).toLocaleString('id-ID');
  // angka acak dengan benih (untuk tantangan harian)
  R.benih = function (s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; };

  // ---------- simpanan ----------
  R.simpan = {
    ambil(k, b) { try { const v = localStorage.getItem('rg_' + k); return v == null ? b : JSON.parse(v); } catch (e) { return b; } },
    taruh(k, v) { try { localStorage.setItem('rg_' + k, JSON.stringify(v)); } catch (e) {} },
    hapus(k) { try { localStorage.removeItem('rg_' + k); } catch (e) {} }
  };
  R.atur = Object.assign({ suara: true, batas: 0 }, R.simpan.ambil('atur', {}));
  R.simpanAtur = () => R.simpan.taruh('atur', R.atur);

  // ---------- kemajuan, koin, barang ----------
  R.data = Object.assign({ koin: 0, bintang: {}, barang: {}, lencana: {}, rekor: {}, statistik: {} }, R.simpan.ambil('data', {}));
  R.simpanData = () => R.simpan.taruh('data', R.data);
  R.bintangLevel = (g, n) => R.data.bintang[g + ':' + n] || 0;
  R.totalBintang = g => Object.keys(R.data.bintang).filter(k => !g || k.startsWith(g + ':')).reduce((a, k) => a + R.data.bintang[k], 0);
  R.tambahKoin = n => { R.data.koin += n; R.simpanData(); R.segarKoin && R.segarKoin(); };
  R.punya = id => !!R.data.barang[id];
  R.beli = (id, harga) => { if (R.data.koin < harga || R.punya(id)) return false; R.data.koin -= harga; R.data.barang[id] = 1; R.simpanData(); R.segarKoin && R.segarKoin(); R.cekLencana(); return true; };
  R.catat = (k, n) => { R.data.statistik[k] = (R.data.statistik[k] || 0) + (n || 1); R.simpanData(); };

  // ---------- lencana ----------
  R.LENCANA = [
    ['pertama', '🎉', 'Langkah Pertama', 'Selesaikan satu level', d => R.totalBintang() > 0],
    ['bintang30', '⭐', 'Kolektor Bintang', 'Kumpulkan 30 bintang', d => R.totalBintang() >= 30],
    ['bintang100', '🌟', 'Bintang Kos', 'Kumpulkan 100 bintang', d => R.totalBintang() >= 100],
    ['kaya', '💰', 'Juragan Koin', 'Punya 500 koin sekaligus', d => d.koin >= 500],
    ['penjelajah', '🧭', 'Penjelajah', 'Mainkan semua permainan', d => Object.keys(R.mesin).every(g => g === 'komik' || R.totalBintang(g) > 0 || d.statistik['main_' + g])],
    ['detektif', '🔍', 'Detektif Hebat', 'Pecahkan 5 kasus', d => Object.keys(d.bintang).filter(k => k.startsWith('detektif:')).length >= 5],
    ['koki', '👩‍🍳', 'Koki Andalan', 'Sajikan 50 pesanan', d => (d.statistik.saji || 0) >= 50],
    ['pembalap', '🏁', 'Pembalap Kampung', 'Selesaikan 5 trek', d => Object.keys(d.bintang).filter(k => k.startsWith('balap:')).length >= 5],
    ['kata', '🔤', 'Ahli Kata', 'Tebak 10 kata', d => Object.keys(d.bintang).filter(k => k.startsWith('kata:')).length + (d.statistik.harian || 0) >= 10],
    ['programmer', '🤖', 'Programmer Cilik', 'Selesaikan 8 teka-teki robot', d => Object.keys(d.bintang).filter(k => k.startsWith('robot:')).length >= 8],
    ['juragan', '🏪', 'Juragan Sukses', 'Selesaikan 3 minggu di warung', d => Object.keys(d.bintang).filter(k => k.startsWith('juragan:')).length >= 3],
    ['desainer', '👗', 'Desainer Muda', 'Menangkan 5 tantangan butik', d => Object.keys(d.bintang).filter(k => k.startsWith('butik:')).length >= 5],
    ['komikus', '🎨', 'Komikus', 'Simpan 3 komik', d => (d.statistik.komik || 0) >= 3],
    ['belanja', '🛍️', 'Kolektor', 'Buka 10 barang di toko', d => Object.keys(d.barang).length >= 10]
  ];
  R.cekLencana = function () {
    const baru = [];
    R.LENCANA.forEach(([id, ik, nama, ket, syarat]) => { if (!R.data.lencana[id]) { try { if (syarat(R.data)) { R.data.lencana[id] = Date.now(); baru.push([ik, nama]); } } catch (e) {} } });
    if (baru.length) { R.simpanData(); baru.forEach(([ik, n], i) => setTimeout(() => R.toast(ik + ' Lencana baru: ' + n + '!'), i * 1800)); }
  };

  // ---------- bunyi ----------
  let ctx = null;
  R.actx = () => { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; };
  function nada(f, m, lama, jenis, vol) {
    const c = R.actx(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(); o.type = jenis || 'sine'; o.frequency.value = f;
    const t = c.currentTime + m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .16, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + lama);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + lama + .05);
  }
  R.bunyi = function (j) {
    if (!R.atur.suara) return;
    ({ benar: () => { nada(660, 0, .15, 'triangle'); nada(880, .1, .25, 'triangle'); }, salah: () => { nada(250, 0, .2, 'sine', .13); nada(200, .12, .25, 'sine', .11); },
      klik: () => nada(520, 0, .06, 'triangle', .08), koin: () => { nada(1320, 0, .07, 'square', .05); nada(1760, .06, .12, 'triangle', .07); },
      pop: () => { nada(900, 0, .06, 'square', .07); nada(1300, .03, .08, 'triangle', .08); }, tabrak: () => { nada(120, 0, .25, 'sawtooth', .12); nada(80, .05, .3, 'square', .08); },
      menang: () => [523, 659, 784, 1046].forEach((f, i) => nada(f, i * .12, .3, 'triangle')), langkah: () => nada(440, 0, .05, 'triangle', .06),
      kalah: () => [392, 330, 262].forEach((f, i) => nada(f, i * .15, .3, 'triangle', .1)) }[j] || (() => {}))();
  };
  // gumam kucing Pak RT
  R.gumam = function (teks) {
    const c = R.actx(); if (!c || !R.atur.suara) return Promise.resolve();
    const n = Math.max(2, Math.min(7, Math.round(String(teks).split(/\s+/).length * .8))), tanya = /\?\s*$/.test(teks);
    let t = c.currentTime + .02;
    for (let i = 0; i < n; i++) {
      const lama = .09 + Math.random() * .07, f0 = 440 + Math.random() * 180, akhir = i === n - 1 ? (tanya ? 1.4 : .8) : .9 + Math.random() * .3;
      const o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter();
      o.type = 'triangle'; o.frequency.setValueAtTime(f0 * .85, t); o.frequency.linearRampToValueAtTime(f0 * 1.1, t + lama * .35); o.frequency.linearRampToValueAtTime(f0 * akhir, t + lama);
      fl.type = 'lowpass'; fl.frequency.value = 1700; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.14, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + lama);
      o.connect(fl); fl.connect(g); g.connect(c.destination); o.start(t); o.stop(t + lama + .03);
      t += lama + .04 + Math.random() * .03;
    }
    return R.tunggu((t - c.currentTime) * 1000 + 100);
  };

  // ---------- UI umum ----------
  R.modal = function (isi, opsi) {
    opsi = opsi || {};
    const t = R.el('div', { class: 'tirai' }, R.el('div', { class: 'kotak' + (opsi.lebar ? ' lebar' : '') }, isi));
    const tutup = () => { t.remove(); opsi.tutup && opsi.tutup(); };
    if (opsi.lepas !== false) t.addEventListener('click', e => { if (e.target === t) tutup(); });
    document.body.appendChild(t); return tutup;
  };
  R.toast = function (teks) {
    const t = R.el('div', { class: 'toast', teks }); document.body.appendChild(t);
    setTimeout(() => t.classList.add('muncul'), 20); setTimeout(() => { t.classList.remove('muncul'); setTimeout(() => t.remove(), 400); }, 2600);
  };
  R.pakrt = function (teks, lama) {
    let w = document.querySelector('.pakrt');
    if (!w) { w = R.el('div', { class: 'pakrt' }, [R.img('aset/pakrt/sapa.webp'), R.el('div', { class: 'gelembung' })]); document.body.appendChild(w); }
    const g = w.querySelector('.gelembung'); g.textContent = teks; w.classList.add('muncul');
    clearTimeout(R._tp); R._tp = setTimeout(() => w.classList.remove('muncul'), lama || 3500);
    return R.gumam(teks);
  };
  R.konfeti = function () {
    const w = ['#EF4444', '#FACC15', '#22C55E', '#3B82F6', '#A855F7', '#F97316'];
    for (let i = 0; i < 40; i++) { const k = R.el('div', { class: 'konfeti', gaya: `left:${Math.random() * 100}vw;background:${R.satu(w)};animation-delay:${Math.random() * .5}s` }); document.body.appendChild(k); setTimeout(() => k.remove(), 2600); }
  };
  R.gerbang = function (lanjut) {
    const a = R.antara(12, 29), b = R.antara(6, 9);
    const inp = R.el('input', { type: 'number', inputmode: 'numeric', placeholder: '?', gaya: 'text-align:center;font-size:28px' });
    const ps = R.el('div', { class: 'pesan' });
    const cek = () => { if (+inp.value === a * b) { tutup(); lanjut(); } else { ps.textContent = 'Belum tepat.'; inp.value = ''; } };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') cek(); });
    const tutup = R.modal([R.el('h2', { teks: 'Khusus orang tua' }), R.el('p', { teks: 'Jawab untuk melanjutkan:' }),
      R.el('p', { class: 'judul tengah', gaya: 'font-size:36px', teks: `${a} × ${b} = ?` }), inp, ps,
      R.el('div', { class: 'baris', gaya: 'justify-content:center;margin-top:10px' }, [R.el('button', { class: 'btn-dua', teks: 'Batal', onclick: () => tutup() }), R.el('button', { class: 'btn', teks: 'Lanjut', onclick: cek })])]);
    setTimeout(() => inp.focus(), 60);
  };
  R.unduhKanvas = (c, nama) => c.toBlob(b => { const a = R.el('a', { href: URL.createObjectURL(b), download: nama }); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); });
  R.muatGambar = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = R.emoji(src); });
})(window.R);
