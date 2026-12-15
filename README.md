# Prabu — Digital Portfolio v2.0

Portofolio personal statis untuk Prabu. Dibangun dengan HTML, CSS, dan JavaScript murni. Tidak memerlukan framework atau proses build.

## Pembaruan v2.0

- Visual dark premium dengan aksen gold, blue, dan cyan.
- Hero baru dengan kartu monogram interaktif.
- Navigasi sticky dengan indikator section aktif dan menu mobile.
- Scroll progress, reveal-on-scroll, pointer tilt, dan hover micro-interactions.
- Filter proyek interaktif: Semua, IoT, Aplikasi, Game, Eksperimen.
- Empat kartu proyek dengan visual CSS/SVG buatan sendiri.
- Layout responsif untuk desktop, tablet, dan ponsel.
- Dukungan `prefers-reduced-motion`, skip navigation, dan focus-visible.
- Data kontak dan sosial diatur melalui `site-config.js`.

## Personalisasi

Buka `site-config.js` dan isi hanya tautan publik yang memang ingin ditampilkan. Email boleh dikosongkan. Jangan masukkan password, token, API key, atau data sensitif.

```js
window.SITE_CONFIG = {
  name: "Prabu",
  contactEmail: "",
  githubUrl: "https://github.com/prabbbz",
  instagramUrl: "",
  linkedinUrl: "",
  robloxProfileUrl: "",
  robloxUrl: "https://www.roblox.com/id/games/117924442282551/Steal-An-Eggs"
};
```

## Menjalankan secara lokal

Klik dua kali `index.html` atau gunakan Live Server di VS Code. Tidak ada langkah build.

## Deploy ke Cloudflare Workers (konfigurasi proyek ini)

Proyek ini disiapkan untuk Worker bernama `prabu`, menggunakan static assets. `wrangler.jsonc` mengarahkan Worker ke folder situs saat ini; `.assetsignore` mencegah file README, script publikasi, dan konfigurasi Wrangler ikut disajikan ke pengunjung.

### Pilihan A — Git deployment otomatis (disarankan)

1. Pastikan repository GitHub `prabbbz/prabu-portfolio` berisi seluruh file proyek ini di root repository.
2. Di Cloudflare, buka **Workers & Pages → prabu → Settings → Builds**.
3. Jika belum terhubung, pilih **Connect** pada bagian Git Repository dan hubungkan repository `prabbbz/prabu-portfolio`.
4. Gunakan branch `main`.
5. Build command boleh dikosongkan karena situs ini tidak membutuhkan proses build.
6. Deploy command: `npx wrangler deploy`.
7. Simpan konfigurasi. Cloudflare akan membangun dan deploy saat ada commit baru.

Penting: nama Worker pada dashboard harus sama dengan nilai `name` di `wrangler.jsonc`, yaitu `prabu`.

### Push pembaruan dari Windows

Salin/ganti semua file proyek ini ke folder lokal yang terhubung dengan repository. Pastikan file tersembunyi `.assetsignore` dan `wrangler.jsonc` ikut tersalin. Buka PowerShell dari folder repository dan jalankan:

```powershell
git add -A
git commit -m "Upgrade Prabu portfolio UI"
git push origin main
```

Jika Cloudflare Git Builds sudah terhubung, push ke `main` akan memicu deployment otomatis. Periksa status build di dashboard sebelum menganggap perubahan sudah live.

### Pilihan B — Deploy manual dengan Wrangler

Jika Git Builds belum diaktifkan, install Node.js LTS, buka PowerShell di folder proyek, lalu jalankan:

```powershell
npx wrangler login
npx wrangler deploy
```

Tinjau nama Worker yang ditampilkan sebelum menyetujui deployment. Konfigurasi ini menargetkan Worker `prabu`.

## Struktur folder

```text
prabu-portfolio/
├── index.html
├── styles.css
├── script.js
├── site-config.js
├── wrangler.jsonc
├── .assetsignore
├── README.md
├── publish-to-github.ps1
└── assets/
    └── favicon.svg
```

## Catatan akurasi konten

Deskripsi proyek ditulis sebagai eksplorasi, proyek akademik, atau pengembangan yang sedang berjalan sesuai konteks yang tersedia. Tidak ada klaim pengalaman kerja profesional, sertifikasi, jumlah pengguna, atau status rilis yang ditambahkan.
