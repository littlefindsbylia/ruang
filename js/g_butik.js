/* Ruang · Butik Kos: desain pakaian, ikuti tantangan tema */
(function (R) {
  'use strict';
  const el = R.el;
  R.mesin = R.mesin || {};
  const WARNA = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#14B8A6', '#3B82F6', '#6366F1', '#A855F7', '#EC4899', '#F5F5F4', '#78716C', '#1F2937'];
  const KULIT = ['#F2C9A0', '#D9A77C', '#B07A52', '#8A5A3B'];
  const MOTIF = [['polos', 'Polos', null], ['garis', 'Garis', 'butik_motif_garis'], ['titik', 'Polkadot', 'butik_motif_titik'], ['kotak', 'Kotak', 'butik_motif_kotak']];
  // bagian pakaian: path SVG (kanvas 300x520), label tema
  const ATASAN = {
    kaos: { nama: 'Kaos', tag: ['santai', 'pantai', 'olahraga'], d: 'M95 160 L130 145 Q150 160 170 145 L205 160 L232 205 L208 218 L200 200 L200 290 L100 290 L100 200 L92 218 L68 205 Z' },
    kemeja: { nama: 'Kemeja', tag: ['sekolah', 'formal'], d: 'M95 160 L132 145 L150 175 L168 145 L205 160 L238 255 L214 262 L200 210 L200 292 L100 292 L100 210 L86 262 L62 255 Z' },
    sweter: { nama: 'Sweter', tag: ['dingin', 'santai'], kunci: 'butik_sweter', d: 'M92 160 L130 145 Q150 156 170 145 L208 160 L240 262 L214 270 L202 215 L204 296 L96 296 L98 215 L86 270 L60 262 Z' },
    jaket: { nama: 'Jaket', tag: ['hujan', 'dingin'], kunci: 'butik_jaket', d: 'M90 158 L128 142 L150 160 L172 142 L210 158 L242 265 L216 272 L204 215 L206 300 L94 300 L96 215 L84 272 L58 265 Z' },
    gaun: { nama: 'Gaun', tag: ['pesta', 'formal'], gaun: true, kunci: 'butik_gaun', d: 'M110 150 L132 145 Q150 158 168 145 L190 150 L196 230 L240 420 L60 420 L104 230 Z' }
  };
  const BAWAHAN = {
    celana: { nama: 'Celana panjang', tag: ['sekolah', 'formal', 'dingin'], d: 'M100 290 L200 290 L206 455 L160 455 L152 330 L148 330 L140 455 L94 455 Z' },
    pendek: { nama: 'Celana pendek', tag: ['pantai', 'olahraga', 'santai'], d: 'M100 290 L200 290 L208 370 L160 370 L152 330 L148 330 L140 370 L92 370 Z' },
    rok: { nama: 'Rok', tag: ['sekolah', 'pesta', 'santai'], d: 'M102 290 L198 290 L224 385 L76 385 Z' },
    rokpanjang: { nama: 'Rok panjang', tag: ['formal', 'pesta'], kunci: 'butik_rok_panjang', d: 'M102 290 L198 290 L232 455 L68 455 Z' }
  };
  const SEPATU = {
    sneakers: { nama: 'Sneakers', tag: ['olahraga', 'sekolah', 'santai'], d: 'M92 470 L142 470 L146 495 L80 495 Q80 478 92 470 Z M158 470 L208 470 Q220 478 220 495 L154 495 Z' },
    sandal: { nama: 'Sandal', tag: ['pantai', 'santai'], d: 'M86 488 L146 488 L146 497 L86 497 Z M154 488 L214 488 L214 497 L154 497 Z M108 476 L124 488 M176 476 L192 488' },
    bot: { nama: 'Sepatu bot', tag: ['hujan', 'dingin'], kunci: 'butik_bot', d: 'M94 430 L142 430 L144 497 L80 497 Q80 478 94 470 Z M158 430 L206 430 L206 470 Q220 478 220 497 L156 497 Z' },
    pesta: { nama: 'Sepatu pesta', tag: ['pesta', 'formal'], d: 'M96 478 L142 478 L142 497 L104 497 L96 490 Z M158 478 L204 478 L196 490 L196 497 L158 497 Z' }
  };
  const AKSESORI = [
    { id: 'topi_pet', nama: 'Topi', tag: ['olahraga', 'pantai'], x: 104, y: 22, w: 92 },
    { id: 'kacamata_hitam', nama: 'Kacamata hitam', tag: ['pantai'], x: 112, y: 70, w: 76 },
    { id: 'kacamata', nama: 'Kacamata', tag: ['sekolah', 'formal'], x: 112, y: 70, w: 76 },
    { id: 'syal', nama: 'Syal', tag: ['dingin'], x: 102, y: 128, w: 96 },
    { id: 'payung', nama: 'Payung', tag: ['hujan'], x: 200, y: 150, w: 90, kunci: 'butik_payung' },
    { id: 'tas_tangan', nama: 'Tas', tag: ['pesta', 'formal'], x: 20, y: 250, w: 70, kunci: 'butik_tas' },
    { id: 'tas_sekolah', nama: 'Ransel', tag: ['sekolah'], x: 196, y: 180, w: 80 },
    { id: 'mahkota', nama: 'Mahkota', tag: ['pesta'], x: 114, y: 6, w: 72, kunci: 'butik_mahkota' },
    { id: 'jam_tangan', nama: 'Jam tangan', tag: ['formal', 'sekolah'], x: 212, y: 248, w: 34 },
    { id: 'bola', nama: 'Bola', tag: ['olahraga'], x: 210, y: 410, w: 70 }
  ];
  const TAG_NAMA = { santai: 'santai', pantai: 'ke pantai', olahraga: 'olahraga', sekolah: 'sekolah', formal: 'acara resmi', dingin: 'cuaca dingin', hujan: 'hujan', pesta: 'pesta' };

  function pola(id, warna) {
    const g = '#ffffff99';
    return { polos: '', garis: `<pattern id="m${id}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="${warna}"/><rect width="16" height="6" fill="${g}"/></pattern>`,
      titik: `<pattern id="m${id}" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="${warna}"/><circle cx="9" cy="9" r="3.5" fill="${g}"/></pattern>`,
      kotak: `<pattern id="m${id}" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="${warna}"/><rect width="10" height="10" fill="${g}"/><rect x="10" y="10" width="10" height="10" fill="${g}"/></pattern>` };
  }
  function svgBaju(s) {
    const isi = (id, bagian) => { const p = pola(id, bagian.warna)[bagian.motif] || ''; return { def: p, fill: p ? `url(#m${id})` : bagian.warna }; };
    const a = isi('a', s.atasan), b = isi('b', s.bawahan), c = isi('c', s.sepatu);
    const A = ATASAN[s.atasan.model], B = BAWAHAN[s.bawahan.model], C = SEPATU[s.sepatu.model];
    const rambut = { pendek: `<path d="M110 70 Q112 32 150 30 Q190 32 190 72 Q182 52 150 50 Q118 52 110 70 Z" fill="${s.rambut}"/>`,
      panjang: `<path d="M108 75 Q108 28 150 28 Q192 28 192 75 L196 150 L176 150 L178 70 Q150 52 122 70 L124 150 L104 150 Z" fill="${s.rambut}"/>`,
      kuncir: `<path d="M110 70 Q112 32 150 30 Q190 32 190 72 Q182 52 150 50 Q118 52 110 70 Z" fill="${s.rambut}"/><circle cx="104" cy="58" r="14" fill="${s.rambut}"/><circle cx="196" cy="58" r="14" fill="${s.rambut}"/>`,
      kerudung: `<path d="M104 86 Q104 26 150 26 Q196 26 196 86 L210 150 Q150 172 90 150 Z" fill="${s.rambut}"/>` }[s.gayaRambut];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 520"><defs>${a.def}${b.def}${c.def}</defs>
      <rect x="128" y="112" width="44" height="40" fill="${s.kulit}"/>
      <path d="M100 200 L84 300 L104 302 Z M200 200 L216 300 L196 302 Z" fill="${s.kulit}"/>
      <rect x="104" y="300" width="40" height="190" rx="14" fill="${s.kulit}"/><rect x="156" y="300" width="40" height="190" rx="14" fill="${s.kulit}"/>
      ${s.gayaRambut === 'kerudung' ? '' : `<circle cx="150" cy="80" r="44" fill="${s.kulit}"/>`}
      ${s.gayaRambut === 'kerudung' ? rambut + `<ellipse cx="150" cy="84" rx="32" ry="36" fill="${s.kulit}"/>` : rambut}
      <circle cx="136" cy="84" r="4" fill="#2B2140"/><circle cx="164" cy="84" r="4" fill="#2B2140"/><path d="M140 100 Q150 108 160 100" stroke="#2B2140" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${A.gaun ? '' : `<path d="${B.d}" fill="${b.fill}" stroke="rgba(0,0,0,.25)" stroke-width="2"/>`}
      <path d="${A.d}" fill="${a.fill}" stroke="rgba(0,0,0,.25)" stroke-width="2"/>
      <path d="${C.d}" fill="${c.fill}" stroke="rgba(0,0,0,.35)" stroke-width="2"/></svg>`;
  }

  R.mesin.butik = {
    nama: 'Butik Kos', ikon: '👗', ikonGambar: 'gaun', ket: 'Desain baju, menangkan tantangan', warna: ['#9D174D', '#F9A8D4'], punyaLevel: true,
    petunjuk: 'Ikuti tema tantangan, lalu tekan "Tampil!". Atau coba Desain Bebas.',
    mode: [{ id: 'bebas', nama: '✏️ Desain Bebas', judul: 'Desain Bebas' }],
    mulai(api) {
      const L = api.level, bebas = L && L.id === 'bebas';
      const s = { kulit: R.satu(KULIT), rambut: '#3B2A20', gayaRambut: 'pendek', atasan: { model: 'kaos', warna: '#3B82F6', motif: 'polos' },
        bawahan: { model: 'celana', warna: '#1F2937', motif: 'polos' }, sepatu: { model: 'sneakers', warna: '#F5F5F4', motif: 'polos' }, aks: [] };
      let tab = 'atasan';
      const p = R.kosong(api.panggung);
      if (!bebas) p.appendChild(el('div', { class: 'papan-kartu tengah', gaya: 'margin-bottom:8px' }, [el('b', { class: 'judul', gaya: 'font-size:20px', teks: '🎯 Tema: ' + L.judul }),
        el('div', { teks: L.ket + (L.warna ? ' Wajib ada warna ' + L.warna.nama + '.' : '') })]));
      const panggung = el('div', { class: 'panggung-butik' }), tabs = el('div', { class: 'baris-mode' }), pilihan = el('div', { class: 'pilihan-butik' });
      p.appendChild(panggung); p.appendChild(tabs); p.appendChild(pilihan);
      const kunci = k => k && !R.punya(k);
      function gambar() {
        R.kosong(panggung).innerHTML = svgBaju(s);
        s.aks.forEach(id => { const a = AKSESORI.find(x => x.id === id); panggung.appendChild(R.img(a.id, { class: 'aks', gaya: `left:${a.x / 3}%;top:${a.y / 5.2}%;width:${a.w / 3}%` })); });
      }
      function gambarPilihan() {
        R.kosong(tabs); [['atasan', '👕 Atasan'], ['bawahan', '👖 Bawahan'], ['sepatu', '👟 Sepatu'], ['aks', '🎀 Aksesori'], ['tubuh', '💇 Rambut']].forEach(([k, n]) =>
          tabs.appendChild(el('button', { class: 'btn-dua' + (tab === k ? ' aktif' : ''), teks: n, onclick: () => { tab = k; R.bunyi('klik'); gambarPilihan(); } })));
        R.kosong(pilihan);
        const tombolKunci = (nama, k, pilih, aktif) => el('button', { class: 'opsi-butik' + (aktif ? ' aktif' : '') + (kunci(k) ? ' terkunci' : ''), onclick: () => { if (kunci(k)) return R.toast('🔒 Buka di Toko 🛍️'); pilih(); R.bunyi('pop'); gambar(); gambarPilihan(); } }, (kunci(k) ? '🔒 ' : '') + nama);
        if (tab === 'tubuh') {
          pilihan.appendChild(el('div', { class: 'baris' }, ['pendek', 'panjang', 'kuncir', 'kerudung'].map(g => tombolKunci(g[0].toUpperCase() + g.slice(1), null, () => s.gayaRambut = g, s.gayaRambut === g))));
          pilihan.appendChild(el('div', { class: 'palet-b' }, ['#3B2A20', '#1F1F1F', '#7C4A2D', '#C08A3E'].concat(WARNA.slice(0, 9)).map(w => el('button', { class: 'cat-b' + (s.rambut === w ? ' aktif' : ''), gaya: 'background:' + w, onclick: () => { s.rambut = w; gambar(); gambarPilihan(); } }))));
          pilihan.appendChild(el('div', { class: 'palet-b' }, KULIT.map(w => el('button', { class: 'cat-b' + (s.kulit === w ? ' aktif' : ''), gaya: 'background:' + w, onclick: () => { s.kulit = w; gambar(); gambarPilihan(); } }))));
          return;
        }
        if (tab === 'aks') {
          pilihan.appendChild(el('div', { class: 'baris' }, AKSESORI.map(a => el('button', { class: 'opsi-butik gbr' + (s.aks.includes(a.id) ? ' aktif' : '') + (kunci(a.kunci) ? ' terkunci' : ''), onclick: () => {
            if (kunci(a.kunci)) return R.toast('🔒 Buka di Toko 🛍️');
            s.aks = s.aks.includes(a.id) ? s.aks.filter(x => x !== a.id) : s.aks.concat(a.id); R.bunyi('pop'); gambar(); gambarPilihan();
          } }, [R.img(a.id), el('span', { teks: a.nama })]))));
          return;
        }
        const KAT = { atasan: ATASAN, bawahan: BAWAHAN, sepatu: SEPATU }[tab], bag = s[tab];
        if (tab === 'bawahan' && ATASAN[s.atasan.model].gaun) pilihan.appendChild(el('p', { class: 'kecil', gaya: 'color:#fff', teks: 'Gaun sudah menutup bawahan.' }));
        pilihan.appendChild(el('div', { class: 'baris' }, Object.keys(KAT).map(m => tombolKunci(KAT[m].nama, KAT[m].kunci, () => bag.model = m, bag.model === m))));
        pilihan.appendChild(el('div', { class: 'palet-b' }, WARNA.map(w => el('button', { class: 'cat-b' + (bag.warna === w ? ' aktif' : ''), gaya: 'background:' + w, onclick: () => { bag.warna = w; R.bunyi('klik'); gambar(); gambarPilihan(); } }))));
        pilihan.appendChild(el('div', { class: 'baris' }, MOTIF.map(([id, n, k]) => tombolKunci(n, k, () => bag.motif = id, bag.motif === id))));
      }
      function nilai() {
        const tema = L.tag, cocok = [];
        const A = ATASAN[s.atasan.model];
        const potong = [['Atasan', A.tag], A.gaun ? null : ['Bawahan', BAWAHAN[s.bawahan.model].tag], ['Sepatu', SEPATU[s.sepatu.model].tag]].filter(Boolean);
        const utama = potong.filter(([, t]) => t.includes(tema)).length;
        const aksCocok = s.aks.some(id => AKSESORI.find(a => a.id === id).tag.includes(tema));
        let warnaOk = true;
        if (L.warna) warnaOk = [s.atasan.warna, s.bawahan.warna, s.sepatu.warna].includes(L.warna.hex);
        let b = utama === potong.length ? 2 : utama >= 1 ? 1 : 0;
        if (b === 2 && aksCocok && warnaOk) b = 3;
        if (L.warna && !warnaOk) b = Math.min(b, 1);
        potong.forEach(([n, t]) => { if (!t.includes(tema)) cocok.push(n + ' kurang cocok untuk ' + TAG_NAMA[tema]); });
        if (!aksCocok) cocok.push('Coba tambahkan aksesori yang cocok');
        if (!warnaOk) cocok.push('Jangan lupa warna ' + L.warna.nama);
        return { b, saran: cocok };
      }
      const aksi = el('div', { class: 'baris', gaya: 'justify-content:center;margin-top:8px' }, [
        el('button', { class: 'btn-dua', teks: '📷 Simpan', onclick: () => simpanGambar() }),
        bebas ? el('button', { class: 'btn', teks: 'Selesai', onclick: () => api.selesai(3, 3, 'Desainmu keren!') }) :
          el('button', { class: 'btn', teks: '✨ Tampil!', onclick: async () => {
            panggung.classList.add('catwalk'); R.bunyi('menang'); await R.tunggu(1200); panggung.classList.remove('catwalk');
            const h = nilai();
            if (h.b === 0) { R.bunyi('salah'); R.pakrt('Hmm, belum sesuai tema. ' + (h.saran[0] || '')); return; }
            api.selesai(h.b, h.b * 8, h.b === 3 ? 'Sempurna! Juri terpukau.' : h.saran.slice(0, 2).join('. ') + '.');
          } })
      ]);
      p.appendChild(aksi);
      async function simpanGambar() {
        const c = el('canvas', { width: 600, height: 1040 }), x = c.getContext('2d');
        const g = x.createLinearGradient(0, 0, 0, 1040); g.addColorStop(0, '#FDE7F3'); g.addColorStop(1, '#F9A8D4'); x.fillStyle = g; x.fillRect(0, 0, 600, 1040);
        const im = await R.muatGambar('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgBaju(s)));
        if (im) x.drawImage(im, 0, 0, 600, 1040);
        for (const id of s.aks) { const a = AKSESORI.find(z => z.id === id), i2 = await R.muatGambar(a.id); if (i2) x.drawImage(i2, a.x * 2, a.y * 2, a.w * 2, a.w * 2); }
        x.font = '28px "Patrick Hand"'; x.fillStyle = '#9D174D'; x.fillText('Butik Kos · Ruang @littlefindsbylia', 20, 1020);
        R.unduhKanvas(c, 'desain-butik-kos.png');
      }
      gambar(); gambarPilihan();
      R.pakrt(bebas ? 'Bebas berkreasi! Simpan desain terbaikmu.' : 'Tantangan: ' + L.judul + '. Pilih pakaian yang cocok!');
    }
  };
})(window.R);
