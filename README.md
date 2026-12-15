# Prabu — Editorial Red Portfolio

Website portofolio statis dengan gaya editorial hitam-merah yang mengikuti referensi desain yang diberikan: display type besar, hero video portrait, selected projects, about/skills, work process, quote panel, dan contact section.

## Hero video

Video unggahan pengguna sudah dikonversi ke MP4 browser-friendly dan dipasang sebagai video hero dengan:

- `autoplay`
- `muted`
- `loop`
- `playsinline`
- poster fallback (`assets/prabu-hero-poster.jpg`)

Browser/perangkat yang membatasi autoplay akan tetap menampilkan poster. Tidak ada audio yang diputar.

## Menjalankan lokal

Buka `index.html` di browser atau gunakan Live Server. Koneksi internet dibutuhkan untuk memuat Google Fonts; font fallback tetap tersedia jika font eksternal tidak bisa dimuat.

## Pembaruan GitHub

Salin/ganti seluruh isi folder ini ke `C:\xampp\htdocs\prabu-portfolio`, termasuk folder `assets` dan file tersembunyi `.assetsignore`. Kemudian jalankan:

```powershell
git add -A
git commit -m "Redesign portfolio with looping hero video"
git push origin main
```

## Cloudflare Workers static assets

Konfigurasi `wrangler.jsonc` tetap menggunakan Worker bernama `prabu` dengan static assets dari direktori proyek. Untuk deployment Git otomatis, pastikan Cloudflare Worker `prabu` terhubung ke repository `prabbbz/prabu-portfolio`, branch `main`, dan deploy command `npx wrangler deploy`. Jika masih memakai deploy manual, jalankan `npx wrangler deploy` dari folder ini setelah login Wrangler.

## Konten yang dipakai

Portofolio menampilkan latar Informatika dan proyek yang sebelumnya telah dibahas: monitoring aki IoT, Kairolys, Roblox Experiences, dan PRABU PS2 Core. Tidak ada klaim jumlah klien, lama pengalaman profesional, sertifikasi, atau alamat email yang tidak diberikan.
