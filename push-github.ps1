$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot

git rev-parse --show-toplevel *> $null
if ($LASTEXITCODE -ne 0) {
  Write-Host "Folder ini bukan repository Git." -ForegroundColor Red
  exit 1
}

$branch = (git branch --show-current).Trim()
if ($LASTEXITCODE -ne 0 -or -not $branch) {
  Write-Host "Tidak dapat menentukan branch aktif." -ForegroundColor Red
  exit 1
}

$remote = git remote get-url origin
if ($LASTEXITCODE -ne 0) {
  Write-Host "Remote 'origin' belum dikonfigurasi." -ForegroundColor Red
  exit 1
}

Write-Host "Branch : $branch"
Write-Host "Remote : $remote"
Write-Host "`nPerubahan saat ini:"
git status --short
if ($LASTEXITCODE -ne 0) {
  Write-Host "Gagal membaca status Git." -ForegroundColor Red
  exit 1
}

$answer = Read-Host "`nStage semua perubahan non-ignored? Periksa daftar di atas dulu [y/N]"
if ($answer -notmatch "^(y|yes)$") {
  Write-Host "Dibatalkan; tidak ada perubahan yang di-stage."
  exit 0
}

git add -A
if ($LASTEXITCODE -ne 0) {
  Write-Host "Gagal menambahkan perubahan." -ForegroundColor Red
  exit 1
}

git diff --cached --quiet
$diffExitCode = $LASTEXITCODE
if ($diffExitCode -eq 0) {
  Write-Host "Tidak ada perubahan untuk di-commit."
  exit 0
}
if ($diffExitCode -ne 1) {
  Write-Host "Gagal memeriksa perubahan yang di-stage." -ForegroundColor Red
  exit $diffExitCode
}

Write-Host "`nRingkasan perubahan yang akan di-commit:"
git diff --cached --stat
if ($LASTEXITCODE -ne 0) {
  Write-Host "Gagal menampilkan ringkasan perubahan." -ForegroundColor Red
  exit 1
}

$message = Read-Host "`nPesan commit"
if ([string]::IsNullOrWhiteSpace($message)) {
  Write-Host "Pesan commit kosong; dibatalkan."
  exit 0
}

$answer = Read-Host "Lanjutkan commit dan push ke origin/$branch? [y/N]"
if ($answer -notmatch "^(y|yes)$") {
  Write-Host "Dibatalkan. Perubahan tetap di-stage, belum di-commit."
  exit 0
}

git commit -m $message
if ($LASTEXITCODE -ne 0) {
  Write-Host "Commit gagal. Periksa pesan Git di atas." -ForegroundColor Red
  exit 1
}

git push origin $branch
if ($LASTEXITCODE -ne 0) {
  Write-Host "Push gagal. Commit tetap tersimpan lokal; coba jalankan skrip lagi setelah memperbaiki masalah." -ForegroundColor Red
  exit 1
}

Write-Host "`nBerhasil push ke origin/$branch." -ForegroundColor Green
