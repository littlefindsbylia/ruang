/* Ruang · Robot Pak RT: susun perintah untuk menuntun robot ke ikan */
(function (R) {
  'use strict';
  const el = R.el;
  R.mesin = R.mesin || {};
  const ARAH = { '>': [0, 1], 'v': [1, 0], '<': [0, -1], '^': [-1, 0] }, PUTAR = ['^', '>', 'v', '<'];
  const LABEL = { F: '⬆️ Maju', L: '↩️ Kiri', R: '↪️ Kanan', '(2': '🔁 Ulangi 2× [', '(3': '🔁 Ulangi 3× [', '(4': '🔁 Ulangi 4× [', ')': ']' };
  R.mesin.robot = {
    nama: 'Robot Pak RT', ikon: '🤖', ikonGambar: 'robot', ket: 'Susun perintah, tuntun robot ke ikan', warna: ['#6D28D9', '#C4B5FD'], punyaLevel: true,
    petunjuk: 'Susun perintah, lalu tekan ▶️ Jalankan. Kiri/Kanan hanya memutar badan robot.',
    mulai(api) {
      const L = api.level, peta = L.peta.map(r => r.split('')), B = peta.length, K = peta[0].length;
      let awal = null, bintangPeta = 0;
      peta.forEach((r, i) => r.forEach((c, j) => { if ('>v<^'.includes(c)) awal = { r: i, c: j, a: c }; if (c === '*') bintangPeta++; }));
      const blok = L.blok || ['F', 'L', 'R'];
      let prog = [], jalan = false, coba = 0, kursor = 0;
      const p = R.kosong(api.panggung);
      const papan = el('div', { class: 'papan-robot', gaya: `grid-template-columns:repeat(${K},1fr);max-width:${Math.min(460, K * 64)}px` });
      const sel = [];
      peta.forEach((r, i) => r.forEach((c, j) => { const d = el('div', { class: 'sel-robot' + (c === '#' ? ' dinding' : '') }); if (c === 'F') d.appendChild(R.img('ikan_biru')); if (c === '*') d.appendChild(R.img('bintang', { class: 'bintang-r' })); sel.push(d); papan.appendChild(d); }));
      const robot = R.img('robot', { class: 'robot' });
      const panah = el('div', { class: 'panah-robot', teks: '➜' });
      const prgEl = el('div', { class: 'program' });
      const pal = el('div', { class: 'baris', gaya: 'justify-content:center;margin:8px 0' }, blok.map(b => el('button', { class: 'blok-r', teks: LABEL[b], onclick: () => {
        if (jalan) return; if (prog.filter(t => t !== ')').length >= L.maks) return R.toast('Maksimal ' + L.maks + ' perintah!');
        if (b.startsWith('(')) { prog.splice(kursor, 0, b, ')'); kursor++; } else { prog.splice(kursor, 0, b); kursor++; }
        R.bunyi('klik'); gambarProg(); } })));
      const keluar = el('button', { class: 'btn-dua', teks: '➡️ Keluar dari ulangi', onclick: () => { const j = prog.indexOf(')', kursor); if (j >= 0) { kursor = j + 1; gambarProg(); } } });
      p.appendChild(el('p', { class: 'subjudul', teks: (L.pesan || 'Tuntun robot ke ikan!') + ' · maks ' + L.maks + ' perintah' + (bintangPeta ? ' · ambil semua ⭐' : '') }));
      p.appendChild(papan); p.appendChild(prgEl); p.appendChild(pal);
      p.appendChild(el('div', { class: 'baris', gaya: 'justify-content:center' }, [
        blok.some(b => b.startsWith('(')) ? keluar : null,
        el('button', { class: 'btn-dua', teks: '⌫ Hapus', onclick: () => { if (jalan || kursor === 0) return; hapusDi(kursor - 1); gambarProg(); } }),
        el('button', { class: 'btn-dua', teks: '🧹 Kosongkan', onclick: () => { if (!jalan) { prog = []; kursor = 0; gambarProg(); taruh(awal.r, awal.c, awal.a); } } }),
        el('button', { class: 'btn', teks: '▶️ Jalankan', onclick: jalankan })]));
      function taruh(r, c, a) {
        sel[r * K + c].appendChild(robot); sel[r * K + c].appendChild(panah);
        panah.style.transform = `rotate(${{ '>': 0, 'v': 90, '<': 180, '^': 270 }[a]}deg)`;
      }
      function gambarProg() {
        R.kosong(prgEl);
        if (!prog.length) prgEl.appendChild(el('span', { class: 'kecil', teks: 'Ketuk perintah di bawah untuk menyusun program…' }));
        const caret = () => el('span', { class: 'kursor' });
        prog.forEach((t, i) => {
          if (i === kursor) prgEl.appendChild(caret());
          prgEl.appendChild(el('button', { class: 'token' + (t.startsWith('(') || t === ')' ? ' ulang' : ''), teks: t.startsWith('(') ? '🔁' + t.slice(1) + '×[' : t === ')' ? ']' : LABEL[t].split(' ')[0], onclick: () => { if (jalan) return; kursor = i + 1; R.bunyi('klik'); gambarProg(); } }));
        });
        if (kursor >= prog.length && prog.length) prgEl.appendChild(caret());
        prgEl.appendChild(el('span', { class: 'hitung', teks: prog.filter(t => t !== ')').length + '/' + L.maks }));
      }
      function hapusDi(i) {
        const t = prog[i];
        if (t === ')') { let d = 0, j = i; for (; j >= 0; j--) { if (prog[j] === ')') d++; if (prog[j].startsWith('(')) d--; if (d === 0) break; } prog.splice(i, 1); prog.splice(j, 1); kursor = Math.max(0, i - 1); }
        else if (t.startsWith('(')) { let d = 0, j = i; for (; j < prog.length; j++) { if (prog[j].startsWith('(')) d++; if (prog[j] === ')') d--; if (d === 0) break; } prog.splice(j, 1); prog.splice(i, 1); kursor = i; }
        else { prog.splice(i, 1); kursor = i; }
      }
      function urai(t) {
        const out = []; let i = 0;
        function blokIsi() { const r = []; while (i < t.length && t[i] !== ')') { const x = t[i++]; if (x.startsWith('(')) { const n = +x.slice(1), isi = blokIsi(); i++; for (let k = 0; k < n; k++) r.push(...isi); } else r.push(x); } return r; }
        out.push(...blokIsi()); return out;
      }
      async function jalankan() {
        if (jalan || !prog.length) return;
        jalan = true; coba++;
        const langkah = urai(prog);
        let { r, c, a } = awal, ambil = 0;
        const sisa = new Set(); peta.forEach((rr, i) => rr.forEach((cc, j) => { if (cc === '*') sisa.add(i * K + j); }));
        sel.forEach(s => { const b = s.querySelector('.bintang-r'); if (b) b.style.opacity = 1; });
        taruh(r, c, a); await R.tunggu(300);
        let gagal = null;
        for (const s of langkah) {
          if (s === 'L') a = PUTAR[(PUTAR.indexOf(a) + 3) % 4];
          else if (s === 'R') a = PUTAR[(PUTAR.indexOf(a) + 1) % 4];
          else { const [dr, dc] = ARAH[a], nr = r + dr, nc = c + dc; if (nr < 0 || nc < 0 || nr >= B || nc >= K || peta[nr][nc] === '#') { gagal = 'Aduh, robot menabrak dinding!'; break; } r = nr; c = nc; }
          taruh(r, c, a); R.bunyi('langkah');
          if (sisa.has(r * K + c)) { sisa.delete(r * K + c); ambil++; const b = sel[r * K + c].querySelector('.bintang-r'); if (b) b.style.opacity = .15; R.bunyi('koin'); }
          await R.tunggu(330);
        }
        if (!gagal && peta[r][c] !== 'F') gagal = 'Robot belum sampai ke ikan.';
        if (gagal) { R.bunyi('salah'); robot.classList.add('goyang'); R.pakrt(gagal + ' Perbaiki programnya, ya.'); await R.tunggu(900); robot.classList.remove('goyang'); taruh(awal.r, awal.c, awal.a); jalan = false; return; }
        const panjang = prog.filter(t => t !== ')').length;
        let b = 1; if (ambil === bintangPeta) b++; if (panjang <= L.par) b++;
        api.selesai(b, b * 6 + (coba === 1 ? 4 : 0), 'Program ' + panjang + ' perintah (target ' + L.par + ')' + (bintangPeta ? ', ⭐ ' + ambil + '/' + bintangPeta : '') + '.');
      }
      taruh(awal.r, awal.c, awal.a); gambarProg();
      R.pakrt(L.pesan || 'Ayo tuntun robot ke ikan!');
    }
  };
})(window.R);
