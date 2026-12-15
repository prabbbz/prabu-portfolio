# Prabu — Personal Portfolio

Website portofolio statis untuk Prabu. Dibangun menggunakan HTML, CSS, dan JavaScript murni; tidak memerlukan Node.js, framework, database, atau proses build.

## Isi website

- Hero interaktif dengan navigasi kaca buram (*glassmorphic*) dan indikator progres baca
- Grid proyek pilihan dengan filter kategori, efek 3D tilt, telemetri IoT hidup, pemutar mini Kairolys, dan modal detail
- Bagian keahlian interaktif, alur kerja, kutipan, dan kontak dengan mockup laptop 3D
- Pengaturan email dan tautan sosial di `site-config.js`

## 1. Personalisasi sebelum publikasi

Buka `site-config.js`, lalu isi kanal kontak yang benar-benar kamu gunakan:

```js
window.SITE_CONFIG = {
  name: "Prabu",
  contactEmail: "email-kamu@contoh.com",
  githubUrl: "https://github.com/username",
  instagramUrl: "https://instagram.com/username",
  linkedinUrl: "https://www.linkedin.com/in/username",
  robloxUrl: "https://roblox-prabbbz.vercel.app/"
};
```

Kosongkan nilai yang belum ingin ditampilkan. Jangan memasukkan token, password, API key, atau data sensitif ke dalam website karena seluruh file situs bersifat publik.

## 2. Cek website di komputer

Ekstrak ZIP ke folder proyek (pastikan folder `assets/` tetap berada di dalamnya), lalu klik dua kali `index.html` untuk membukanya di browser.

## 3. Push ke GitHub dengan satu skrip (Windows)

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\publish-to-github.ps1
```
