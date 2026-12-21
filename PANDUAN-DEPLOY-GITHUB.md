# Panduan deploy tampilan ke GitHub Pages (repo publik, gratis)

Arsitektur: browser -> **GitHub Pages** (tampilan statis) -> `fetch` ke **web app Apps Script** (backend, dipegang terpisah) -> Google Sheets/Drive.

## A. Backend lebih dulu (paket `rekam-backend-apps-script.zip`)
Ikuti `PANDUAN-BACKEND.md` di paket itu sampai Anda memegang URL web app berakhiran `/exec` dan `?api=ping` menampilkan JSON.

## B. Buat repositori publik
1. GitHub > New repository > nama bebas (mis. `rekam`) > **Public** > tanpa README.
2. Dari folder paket ini:
```bash
git init -b main
git add .
git commit -m "Rekam: tampilan web"
git remote add origin https://github.com/<akun>/<repo>.git
git push -u origin main
```
Pastikan `git ls-files` **tidak** memuat `.gs`, `appsscript.json`, atau `.clasp*`. (`.gitignore` dan pengaman di workflow sudah menjaga ini.)

## C. Aktifkan Pages
1. Settings > **Pages** > Source: **GitHub Actions**.
2. Settings > **Secrets and variables > Actions > Variables > New repository variable**: `REKAM_API_URL` = URL `/exec` Anda.
3. Tab **Actions** > **Deploy ke GitHub Pages** > Run workflow. Setelah hijau, situs ada di `https://<akun>.github.io/<repo>/`.

## D. Memperbarui tampilan
Edit `apps-script/Index.html`, commit, push. Terbit otomatis dalam 1-2 menit. (Salin juga berkas yang sama ke project Apps Script bila Anda masih memakai versi tertanam.)

Uji lokal:
```bash
REKAM_API_URL="https://script.google.com/macros/s/XXXX/exec" node tools/build-site.mjs
cd site && python3 -m http.server 8080
```

## E. Yang terlihat publik di repo ini
Kode tampilan (HTML/JS/CSS), nama sheet dan nama fungsi `API_*` yang tampak di kode, serta URL API di `config.js` pada situs terbit (tidak bisa disembunyikan, karena browser memerlukannya). **Tidak ada** data, kata sandi, ID template, atau kode backend. Keamanan bertumpu pada login, token sesi, daftar putih fungsi, dan pembatas login di backend.

## F. Pemecahan masalah
| Gejala | Solusi |
|---|---|
| "Alamat API belum diatur" | Variabel `REKAM_API_URL` kosong; isi lalu jalankan ulang workflow |
| `Failed to fetch` / "Gagal menghubungi server" | Deployment bukan **Anyone**, atau memakai URL `/dev`. Pakai URL `/exec` |
| "Respons server tidak valid" | Server membalas halaman login Google: akses deployment belum Anyone |
| Build gagal di "Pengaman" | Ada berkas backend ter-commit: `git rm --cached <berkas>` lalu push |
| Pages 404 | Source belum "GitHub Actions" atau workflow belum sukses |
| Perubahan tak tampil | Ctrl+Shift+R; tunggu beberapa menit |
