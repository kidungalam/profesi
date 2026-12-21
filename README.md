# Rekam - tampilan web (GitHub Pages)

Repositori **publik** ini hanya berisi tampilan statis. Backend (Google Apps Script) disimpan **terpisah dan tidak boleh** masuk ke repositori ini.

- `apps-script/Index.html` : sumber tampilan (satu berkas).
- `tools/build-site.mjs` : menyusun `site/` dan menulis `config.js` dari variabel `REKAM_API_URL`.
- `.github/workflows/pages.yml` : deploy otomatis ke GitHub Pages. Juga menggagalkan build bila ada berkas `.gs`/`appsscript.json` tidak sengaja ikut ter-commit.

Panduan: **PANDUAN-DEPLOY-GITHUB.md**.
