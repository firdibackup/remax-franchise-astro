# Serah terima: Landing Page REMAX Franchise Indonesia

Situs statis Astro, dua bahasa: Indonesia di `/`, Inggris di `/en/`. Tanpa CMS, database, backend, atau environment variable. Belum pernah dipublikasikan ke domain produksi.

## Jalankan di komputer sendiri

Butuh Node.js 22.12 ke atas (dites di 24.22).

```sh
git clone https://github.com/firdibackup/remax-franchise-astro.git
cd remax-franchise-astro
npm ci
npm run dev
```

Sebelum mengirim perubahan: `npm run check`, `npm run build`, lalu `npm test`. Tes membaca hasil build, jadi build harus lebih dulu.

Jangan push langsung ke `main`. Pakai branch dan pull request.

## Mau ubah apa, buka file mana

| Yang diubah | File |
|---|---|
| Teks Indonesia dan Inggris, daftar post Instagram | `src/data/handoff/content.mjs` |
| Foto per section, gambar gerbang, logo partner | `src/data/handoff/manifest.json`, filenya di `public/assets/` |
| Titik di globe | `src/data/handoff/globe-points.json` |
| Susunan halaman | `src/components/Landing.astro` |
| Warna, font, ukuran, jarak | `src/styles/site.css` |
| Globe | `src/scripts/globe.ts` |
| Animasi Academy | `src/scripts/journey.ts` |
| Gerbang RE dan MAX, menu, filter, form | `src/scripts/site.ts` |
| Alamat email tujuan form | `src/lib/behavior.mjs`, `src/components/Landing.astro`, dan tes di `tests/site.test.mjs` |

`src/data/content.json` dan `src/data/images.json` adalah sisa versi awal dan tidak dipakai halaman. Skrip di `scripts/` adalah alat bantu di komputer lama dan tidak dibutuhkan untuk build. Jangan jalankan `sync-handoff.mjs` setelah mengedit teks atau foto, karena isinya akan ditimpa versi lama.

## Desain, logo, dan aset

| Kebutuhan | Lokasi |
|---|---|
| Style guide web: warna, huruf, ukuran, animasi, aturan logo | [`src/data/handoff/HANDOFF.md`](src/data/handoff/HANDOFF.md) |
| Logo siap web | `public/assets/logo/` |
| Logo bank dan portal | `public/assets/partner/` |
| Brand guide resmi, logo master (AI, PDF, PNG), mockup, file FigCraft, foto pilihan | Paket `REMAX-Franchise-Handover`, minta ke Firdi |
| Foto asli | [Google Drive](https://drive.google.com/drive/folders/1t-yu4L9Zu2__Tfbvyttm6WSqkGm8IoAy?usp=sharing) |
| Naskah konten | [Google Slides](https://docs.google.com/presentation/d/1nX4wHcriLW1A0lBkJdW9fFAGQrm5h4CveUZnr13eJmA/edit?usp=sharing) |

Yang wajib dijaga:

- Tulis REMAX, bukan RE/MAX.
- Logo tidak boleh dimiringkan, diberi efek, atau ditaruh di dalam bentuk.
- Foto di folder `14-perlu-izin-wajah` tidak boleh dipakai.
- Gambar di `public/assets/gate/` dan `advantages/04-team-meeting` adalah buatan AI. Hanya `04-team-meeting` yang diberi keterangan di halaman. Jangan disebut sebagai agen sungguhan.

## Deploy

Vercel: import repo, preset Astro, build `npm run build`, output `dist`. Host statis lain juga bisa, asalkan di root domain. Di subfolder, path aset dan bahasa harus disesuaikan.

## Belum selesai

- [ ] Domain final. Setelah ada: tambah canonical, ubah `hreflang` menjadi URL lengkap, tambah `og:image`.
- [ ] Tujuan lead. Form sekarang hanya membuka draf email ke sherly.leona@remax.co.id dan tidak menyimpan data.
- [ ] Logo developer, sekarang masih placeholder.
- [ ] Gambar GENIUS, masih dari versi pertama.
- [ ] Persetujuan tim brand untuk Balon tanpa tulisan di globe, latar globe, dan animasi logo.
- [ ] Sumber angka statistik di bawah hero.
- [ ] Tes di ponsel fisik.
- [ ] Upgrade Astro. `npm audit` (15 Desember 2026) melaporkan 8 celah, 1 kritis, dan perbaikannya ada di versi mayor baru. Situs ini hanya menghasilkan file statis, jadi celah yang butuh server Astro tidak ikut terpasang di hasil deploy. Tetap rencanakan upgrade dan tes ulang.
