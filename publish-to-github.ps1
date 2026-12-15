$ErrorActionPreference = 'Stop'

# Jalankan skrip ini dari folder proyek; lokasi kerja otomatis diarahkan ke folder skrip.
Set-Location -LiteralPath $PSScriptRoot

Write-Host "`n=== PRABU PORTFOLIO : GITHUB PUBLISHER ===" -ForegroundColor Cyan

if (-not (Test-Path -LiteralPath '.\index.html')) {
    throw 'index.html tidak ditemukan. Pastikan skrip berada di folder utama prabu-portfolio.'
}

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    throw 'Git belum terpasang atau belum masuk PATH. Instal Git for Windows, lalu buka PowerShell baru.'
}

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    throw 'GitHub CLI (gh) belum terpasang. Instal dari https://cli.github.com/ lalu buka PowerShell baru.'
}

Write-Host '[1/5] Memeriksa login GitHub...' -ForegroundColor Yellow
gh auth status
if ($LASTEXITCODE -ne 0) {
    throw 'Belum login GitHub CLI. Jalankan: gh auth login -h github.com -p https -w  lalu jalankan skrip ini lagi.'
}

$username = (gh api user --jq .login).Trim()
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($username)) {
    throw 'Tidak dapat membaca username GitHub dari sesi gh yang aktif.'
}
$repoFullName = "$username/prabu-portfolio"

Write-Host "Akun GitHub : $username" -ForegroundColor Gray
Write-Host "Repository  : $repoFullName" -ForegroundColor Gray

Write-Host '[2/5] Menyiapkan Git...' -ForegroundColor Yellow
if (-not (Test-Path -LiteralPath '.git')) {
    git init
    if ($LASTEXITCODE -ne 0) { throw 'git init gagal.' }
}
git branch -M main
if ($LASTEXITCODE -ne 0) { throw 'Tidak dapat mengatur branch menjadi main.' }

git add -A
if ($LASTEXITCODE -ne 0) { throw 'git add gagal.' }

git diff --cached --quiet
$diffExit = $LASTEXITCODE
if ($diffExit -eq 1) {
    git commit -m 'Publish Prabu personal portfolio'
    if ($LASTEXITCODE -ne 0) { throw 'Commit gagal. Periksa konfigurasi nama/email Git dengan git config.' }
} elseif ($diffExit -gt 1) {
    throw 'Tidak dapat memeriksa perubahan Git.'
} else {
    Write-Host 'Tidak ada perubahan baru untuk di-commit.' -ForegroundColor Gray
}

Write-Host '[3/5] Memastikan repository GitHub tersedia...' -ForegroundColor Yellow
# Hindari `gh repo view` untuk mendeteksi repository yang belum ada:
# pada PowerShell tertentu, pesan stderr dari gh dapat menghentikan skrip
# sebelum `$LASTEXITCODE` sempat diperiksa.
$repoNames = @(gh repo list $username --limit 100 --json name --jq '.[].name' 2>$null)
$repoListExit = $LASTEXITCODE
if ($repoListExit -ne 0) {
    throw 'Gagal membaca daftar repository GitHub. Jalankan `gh auth status` dan pastikan akun memiliki akses ke GitHub.'
}
$repoExists = $false
foreach ($name in $repoNames) {
    if ($name.Trim() -ieq 'prabu-portfolio') {
        $repoExists = $true
        break
    }
}

if (-not $repoExists) {
    Write-Host 'Repository belum ditemukan. Membuat repository publik baru...' -ForegroundColor Gray
    gh repo create $repoFullName --public --description 'Personal portfolio website for Prabu'
    if ($LASTEXITCODE -ne 0) { throw 'Pembuatan repository gagal. Periksa akses akun GitHub dan nama repository.' }
} else {
    Write-Host 'Repository sudah ada; akan digunakan kembali.' -ForegroundColor Gray
}

Write-Host '[4/5] Menghubungkan remote origin...' -ForegroundColor Yellow
$repoUrl = (gh repo view $repoFullName --json url --jq .url).Trim()
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($repoUrl)) {
    throw 'Tidak dapat memperoleh URL repository GitHub.'
}
$originUrl = git remote get-url origin 2>$null
if ($LASTEXITCODE -eq 0) {
    git remote set-url origin $repoUrl
    if ($LASTEXITCODE -ne 0) { throw 'Gagal memperbarui remote origin.' }
} else {
    git remote add origin $repoUrl
    if ($LASTEXITCODE -ne 0) { throw 'Gagal menambahkan remote origin.' }
}

Write-Host '[5/5] Mengirim website ke GitHub...' -ForegroundColor Yellow
git push -u origin main
if ($LASTEXITCODE -ne 0) {
    throw 'Push gagal. Periksa koneksi internet dan akses repository, lalu jalankan skrip lagi.'
}

Write-Host "`nBERHASIL: source code sudah di-push ke GitHub." -ForegroundColor Green
Write-Host "Repository: $repoUrl" -ForegroundColor Cyan
Write-Host 'Langkah berikutnya: hubungkan repository ini ke Cloudflare Pages untuk mendapat domain *.pages.dev.' -ForegroundColor Gray
