# Prabu — Personal Portfolio

Website portofolio statis untuk Prabu. Dibangun menggunakan HTML, CSS, dan JavaScript murni; tidak memerlukan Node.js, framework, database, atau proses build.

## Isi website

- Hero dan navigasi responsif
- Tentang, bidang keahlian, dan proyek pilihan
- Kartu visual proyek yang dibuat dengan CSS
- Menu mobile dan animasi reveal yang tetap memiliki fallback tanpa JavaScript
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
  robloxUrl: "https://www.roblox.com/id/games/117924442282551/Steal-An-Eggs"
};
```

Kosongkan nilai yang belum ingin ditampilkan. Jangan memasukkan token, password, API key, atau data sensitif ke dalam website karena seluruh file situs bersifat publik.

## 2. Cek website di komputer

Ekstrak ZIP, lalu klik dua kali `index.html` untuk membukanya di browser.

## 3. Push ke GitHub dengan satu skrip (Windows)

Skrip `publish-to-github.ps1` akan:

1. Memeriksa Git, GitHub CLI, dan status login.
2. Menyiapkan branch `main` dan membuat commit.
3. Membuat repository publik bernama `prabu-portfolio` jika belum ada.
4. Mengatur remote dan melakukan `git push`.

Persiapan:

- Pasang Git for Windows: https://git-scm.com/download/win
- Pasang GitHub CLI: https://cli.github.com/
- Login GitHub CLI satu kali melalui PowerShell:

```powershell
gh auth login -h github.com -p https -w
```

Setelah login, ekstrak ZIP. Buka PowerShell di folder `prabu-portfolio` (folder yang berisi `index.html` dan `publish-to-github.ps1`), lalu jalankan:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\publish-to-github.ps1
```

Skrip hanya memakai sesi login GitHub CLI yang sudah ada; jangan menaruh password atau token di dalam file. Jika repository `prabu-portfolio` sudah ada, skrip akan menggunakannya kembali.

## 4. Deploy gratis dengan Cloudflare Pages

Setelah push GitHub berhasil:

1. Buka https://dash.cloudflare.com/ dan login atau buat akun gratis.
2. Masuk ke **Workers & Pages**.
3. Pilih **Create application → Pages → Import an existing Git repository**.
4. Hubungkan GitHub dan beri Cloudflare akses ke repository `prabu-portfolio`.
5. Pilih repository tersebut, lalu **Begin setup**.
6. Isi pengaturan deployment:
   - Production branch: `main`
   - Framework preset: `None` / `None (Static HTML)` jika ditampilkan
   - Build command: `exit 0`
   - Build output directory: `.`
7. Pilih **Save and Deploy**.

Setelah deployment sukses, Cloudflare akan memberi alamat gratis dengan pola `https://nama-proyek.pages.dev`. Pastikan nama proyek belum dipakai akun lain. Karena terhubung melalui Git, push berikutnya ke branch `main` akan memicu deployment otomatis.

**Penting:** pilih integrasi Git sejak awal. Dokumentasi Cloudflare menyatakan proyek yang dibuat dengan Direct Upload tidak bisa dikonversi kemudian menjadi Git-integrated project.

Dokumentasi resmi: https://developers.cloudflare.com/pages/framework-guides/deploy-anything/

## 5. Alternatif: GitHub Pages

Jika ingin memakai hosting GitHub saja:

1. Buka repository `prabu-portfolio` di GitHub.
2. Masuk ke **Settings → Pages**.
3. Pada **Build and deployment**, pilih **Deploy from a branch**.
4. Pilih branch `main`, folder `/ (root)`, lalu simpan.
5. Alamat situs biasanya berbentuk `https://USERNAME_GITHUB.github.io/prabu-portfolio/`.

## Struktur folder

```text
prabu-portfolio/
├── index.html
├── styles.css
├── script.js
├── site-config.js
├── publish-to-github.ps1
├── README.md
└── assets/
    └── favicon.svg
```

## Catatan konten

Deskripsi proyek menggambarkan area kerja yang pernah diceritakan dan tidak dimaksudkan sebagai klaim pengalaman kerja profesional atau sertifikasi. Perbarui status, tautan demo, tangkapan layar, dan kontak sesuai kondisi proyek sebenarnya sebelum membagikan portofolio secara luas.
