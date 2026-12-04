# Denaya Birthday Website — Supabase Cloud

## Fitur
- Pengunjung dapat melihat galeri, timeline, cover, dan surat.
- Hanya akun admin Supabase yang dapat login dan mengedit konten.
- Foto galeri, cover, timeline, dan pengaturan disimpan di Supabase.
- MP3 yang dipilih melalui input saat ini hanya diputar di perangkat admin; upload musik bersama belum diaktifkan.

## Setup
1. Upload isi folder ini ke GitHub repository.
2. Pastikan project Supabase memiliki tabel `scrapbook_items` dan `site_settings` serta bucket publik `denaya-media`.
3. Jalankan kebijakan RLS admin dan Storage yang sudah dibuat di SQL Editor.
4. Pastikan public SELECT policy untuk `scrapbook_items` dan `site_settings` tetap aktif.
5. Buat akun admin melalui Supabase Authentication > Users.
6. Pastikan URL dan publishable key di bagian atas `app.js` benar.
7. Deploy melalui GitHub Pages.

## Catatan keamanan
- Frontend hanya menggunakan publishable key.
- Jangan pernah menaruh secret/service_role key dalam repository.
- Bucket `denaya-media` bersifat public agar foto bisa dilihat pengunjung; jangan unggah gambar yang tidak ingin dibagikan melalui URL.
- Pastikan foto yang diunggah memang nyaman dibagikan.


## Birthday countdown & music update
1. Run `music-migration.sql` once in the regular Supabase SQL Editor. It adds two song-path columns to `site_settings`.
2. Deploy the updated `index.html` and `app.js` to GitHub Pages.
3. Log in as admin, go to Edit My Website, choose the two MP3 files, and click Save settings.
4. The countdown targets 5 December 2026 at 00:00 WIB. At that time, the birthday reveal and animated fireworks appear automatically.
5. Visitors must press Play because browsers generally block autoplay with sound.

Only upload audio files you have permission to use. Public bucket URLs are accessible to visitors.
