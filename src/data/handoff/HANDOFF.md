# Handoff desain: Landing Page REMAX Franchise Indonesia

Sumber visual: `../mockup-desktop.png`, `../mockup-mobile.png`, `../storyboard-animasi.png`, dan `../remax-landing-v2.figcraft`.
Kalau spek ini berbeda dengan mockup, ikuti mockup. Kalau menyangkut logo, ikuti brand guide.

## Isi folder
- `public/assets/`: aset siap web, salin apa adanya ke `public/assets/` proyek.
- `manifest.json`: daftar foto per section sesuai urutan mockup, ukuran, gate, partner, dan titik globe.
- `content.mjs`: teks ID dan EN hardcode. `L.id` dan `L.en`, `posts` = 17 post Instagram.

## Keputusan yang sudah final dari Firdi
- Hero hanya logo REMAX di globe. Tidak ada kartu foto dan nama cabang.
- Direktori cabang dihapus: filter wilayah, grid logo, tombol Lihat Semua Kantor. Abaikan key `regionAll` dan `officeMore`.
- Dua bahasa: `/` Indonesia, `/en/` Inggris, pindah bahasa tetap di section yang sama.
- Globe berputar dengan three.js. Gerbang RE dan MAX membuka dan menutup.
- Hardcode tanpa CMS. shadcn dan Framer Motion boleh dipakai.

## Token (dari DESIGN.md)
| Token | Nilai |
|---|---|
| primary | `#0043ff` |
| ink | `#000000` |
| surface | `#faf9f5` |
| hero, GENIUS | `#000e35` |
| footer | `#000000` |
| neutral border | `#e5e7eb` |
| teks sekunder | `#4f5564` |
| aksen di latar gelap | `#a3d4f2` |

- Font: Montserrat saja, 300 sampai 600. Heading 300 atau 400, jangan bold.
- Skala desktop: display 64/74, h2 48/60, h3 29/36, body 18/28 weight 300, label 12/16 weight 600.
- Skala mobile: display 38/46, h2 32/40, body 16/24.
- Container 1320px, margin 60px. Mobile margin 20px. Jarak antar section 120px, mobile 80px.
- Tombol kotak `rounded-none`, tinggi 48px, border 2px, label uppercase 12/600, ikon panah kanan atas.
- Foto: radius 8px di galeri, 0 di mosaik dan kolase.
- shadcn: set `--radius: 0` lalu pakai Button, Input, Textarea, Select, Label, Sheet (menu mobile). Warna lewat CSS variable, jangan pakai default shadcn.
- Jangan pakai gradien, pill, atau shadow besar.

## Section (urutan id, sama di dua bahasa)
`home, about, advantages, academy, training, network, genius, recognition, partners, community, loan, journey, join, contact`

| Section | Pola | Aset |
|---|---|---|
| home | Globe, H1 tengah, 2 tombol | `globe/*`, `logo/*` |
| stats | 4 angka di bawah hero | `content.mjs` |
| about | Teks kiri, mosaik kanan | `photos.about` |
| advantages | Galeri akordeon | `photos.advantages` |
| academy | Kurva foto, lalu 3 kolom audiens | `photos.academy` |
| training | Filter Semua, Video, Foto, grup per audiens | `ig/*`, `posts` |
| network | Kolase, kotak biru berisi judul | `photos.network` |
| genius | Latar navy, 2 layar berjenjang | `genius/*` |
| recognition | Galeri akordeon | `photos.awards` |
| partners | Baris developer, bank, portal | `partners`, `photos.partners` |
| community | Mosaik cermin, foto kanan jadi kiri | `photos.community` |
| loan | Foto kiri, teks kanan | `photo/loan.webp` |
| journey | 4 kolom foto dan langkah | `photos.journey` |
| join | Gerbang RE dan MAX | `logo/re.png`, `logo/max.png`, `gate/*` |
| contact | Teks kiri, form kanan | `content.mjs` |

Mosaik about, posisi `[x,y,w,h]` dalam unit dasar 432 x 408: `[0,65,116,116] [0,191,116,116] [126,0,116,116] [252,41,75,75] [126,126,180,180] [316,126,116,282] [51,317,255,92]`. Slot terakhir kotak biru berisi caption. Community memakai `x' = 432 - x - w`.

Kolase network, `[x,y,w,h]` dalam 1320 x 670: biru `[0,0,380,250]`, lalu foto urut manifest `[0,260,185,190] [195,260,185,190] [0,460,380,210] [390,0,250,330] [390,340,250,330] [650,70,170,180] [830,0,250,250] [1090,50,230,200] [650,260,430,300] [1090,260,230,300] [1090,570,230,100] [650,570,430,100]`.

Alt per grup, pakai sebagai `aria-label` grup foto:
| Grup | ID | EN |
|---|---|---|
| about | Delegasi REMAX Indonesia di acara jaringan global | REMAX Indonesia delegates at global network events |
| advantages | Suasana event, penandatanganan, dan training REMAX | REMAX events, signings, and training sessions |
| academy | Peserta training REMAX di ruang kelas | REMAX training participants in class |
| network | Tim kantor REMAX di Indonesia | REMAX office teams across Indonesia |
| awards | Penghargaan dan pertemuan jaringan REMAX | REMAX awards and network gatherings |
| community | Relawan REMAX di Global REMAX Week | REMAX volunteers at Global REMAX Week |
| journey | Tahapan menjadi mitra franchise REMAX | The stages of becoming a REMAX franchise partner |

## Globe
- Tekstur: `globe/earth-dark-4096.webp`, versi lebih ringan `earth-dark-2048.webp`. Equirectangular 2:1, dari Natural Earth.
- Sphere dipotong oleh bawah hero seperti mockup, pusat di bawah fold. Tinggi hero desktop 900px, mobile 800px.
- Rim atmosfer tipis warna `#a3d4f2`, tanpa bintang.
- Rotasi sumbu Y sekitar 0,04 rad/detik, mulai dari bujur 115 agar Indonesia tampil lebih dulu.
- Titik: `manifest.pins`. Konversi lat/lng ke vektor 3D. Logo sebagai elemen HTML terproyeksi agar tajam, satu logo per titik.
- Logo terdiri dari Balon dan wordmark krem. Balon tidak boleh berdiri sendiri (brand guide hal. 7).
- `countries.json`: 124 lokasi dari Global Map resmi REMAX Q2 2026, satu Balon kecil per lokasi, tersambung garis animasi ke kota logo terdekat.
- Sembunyikan logo saat titik di sisi belakang: `dot(normal, kamera) < 0.15`, fade 200ms.
- Berhenti saat kursor di atas logo.
- Mobile ikut animasi. `prefers-reduced-motion` dan browser tanpa WebGL: `globe/globe-static.webp`, 4 logo posisi tetap.
- Muat three.js secara lazy. Pause saat hero keluar layar.

Revisi Firdi: globe bisa diputar dengan drag, semua titik memakai Balon seragam tanpa tulisan, jumlah 36 titik tersebar merata (`globe-points.json`).

## Gerbang (`join`)
- Desktop: logo total 880px, tinggi 197px, celah terbuka 440px. Celah maksimum brand guide 2/3 lebar logo.
- Mobile: tinggi logo 46px, celah sisa dari lebar 350px.
- `re.png` di kiri, `max.png` di kanan, foto di antaranya, tertahan di dalam celah. Foto tidak boleh menimpa huruf. Bawah foto rata dengan bawah logo.
- Urutan `manifest.gate`, durasi: buka 0,5 detik, tahan 1,8 detik, tutup 0,4 detik, foto fade mengikuti gerbang, ganti isi saat tertutup.
- Easing `[0.76, 0, 0.24, 1]`. Animasikan `x`, jangan `width`, agar halus.
- Mulai saat section masuk layar, berhenti saat keluar.
- `prefers-reduced-motion`: statis terbuka, foto pertama.

## Motion lain
- Reveal: `y 18 ke 0`, opacity 0 ke 1, 0,7 detik, easing `[0.2, 0.7, 0.2, 1]`, sekali saja.
- Galeri akordeon: 1 kartu lebar, sisanya strip 128px, transisi 0,5 detik, tombol panah dan hover. Mobile: scroll horizontal dengan snap, kartu 280px, indikator garis.
- Academy: perjalanan 3D three.js yang terikat scroll, tiga babak Belajar, Bertumbuh, Memimpin. Foto selalu sejajar layar, rasio asli tanpa crop, tanpa garis penghubung, 49 foto. Kata besar kapital, semi bold, letter spacing 1,2%. Tanpa WebGL atau saat kurangi gerakan: kolase statis.
- Training: klik kartu langsung membuka Instagram di tab baru, tanpa pop-up.

## Aturan yang tidak boleh dilanggar
- Jangan pakai teks atau logo RE/MAX lama. Tulis REMAX.
- Logo tidak boleh diletakkan di dalam bentuk, dimiringkan, atau diberi efek.
- Folder `14-perlu-izin-wajah` di `D:\remax-assets` tidak boleh dipakai.
- `gate/*` dan `advantages/04-team-meeting` adalah gambar AI. Jangan disajikan sebagai agen sungguhan di materi final.
- Form tetap membuka draf email ke `sherly.leona@remax.co.id` sampai ada keputusan CRM.
- Developer masih placeholder `paSoon`.

## Yang belum pasti
- `manifest.pins`: negaranya ada di Global Map resmi, tetapi pilihan kotanya ilustrasi.
- Balon kecil tanpa logotipe adalah permintaan Firdi dan perlu dikonfirmasi tim brand, karena guide hal. 7 meminta Balon dipasangkan dengan logotipe.
- Animasi logo dan latar globe belum dikonfirmasi tim brand REMAX.
