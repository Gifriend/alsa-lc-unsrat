# Panduan migrasi Firebase dan Supabase

Panduan ini mengikuti nama konfigurasi dan struktur data yang dipakai aplikasi saat ini. File ini tidak memuat API key atau kredensial akun lama; ambil semua nilai rahasia dari akun baru.

## 1. Environment aplikasi

Salin `.env.example` menjadi `.env.local`, lalu isi nilai dari proyek Firebase dan Supabase yang baru.

| Variabel | Sumber | Catatan |
| --- | --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase Project settings > Web app | Konfigurasi web Firebase |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase Project settings > Web app | Biasanya `project-id.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase Project settings | Harus sama dengan project ID service account |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Firebase Project settings > Web app | Nama bucket Firebase Storage |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase Project settings > Web app |  |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase Project settings > Web app |  |
| `FIREBASE_PROJECT_ID` | Firebase Admin service account | Harus sama dengan project ID web |
| `FIREBASE_CLIENT_EMAIL` | JSON service account | Server only |
| `FIREBASE_PRIVATE_KEY` | JSON service account | Server only; pertahankan `\n` di `.env.local` |
| `SUPABASE_URL` | Supabase Project Settings > API | URL proyek baru |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase Project Settings > API Keys | Key publik; saat ini belum dipakai aplikasi |
| `SUPABASE_SECRET_KEY` | Supabase Project Settings > API Keys | Dipakai route API resources dan publications; hanya server, bypass RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Project Settings > API Keys | Fallback legacy untuk deployment lama; gunakan `SUPABASE_SECRET_KEY` untuk project baru |

Jangan beri awalan `NEXT_PUBLIC_` pada kredensial Firebase Admin, Supabase secret key, atau legacy service-role key. Buat akun admin di Firebase Authentication dengan provider Email/Password aktif. `ADMIN_EMAIL` dan `ADMIN_PASSWORD` bukan variabel yang dibaca kode aplikasi.

## 2. Firestore

Aktifkan Firestore Database dalam mode Native. Salin koleksi dan **ID dokumen dari akun lama** supaya data yang sudah ditautkan tidak berubah. Dokumen berikut adalah pengaturan utama yang sekarang dibaca aplikasi.

### `settings/bod_term`

Document ID: `bod_term`

```json
{
  "value": "2025-2026"
}
```

### `settings/bod_content`

Document ID: `bod_content`

```json
{
  "historyEyebrow": "Legacy of Directors",
  "historyTitle": "Leadership History",
  "departmentalEyebrow": "Departmental Focus",
  "departmentalTitle": "Bagan Kepengurusan Per Affairs",
  "departmentalDescription": "Lima pilar operasional pengurus ALSA LC UNSRAT.",
  "affairs": [
    {
      "id": "internal",
      "name": "Internal Affairs",
      "desc": "Managing internal cohesion, member development, and organizational harmony."
    },
    {
      "id": "external",
      "name": "External Affairs",
      "desc": "Fostering institutional partnerships, alumni network, and public relations."
    },
    {
      "id": "finance",
      "name": "Finance Affairs",
      "desc": "Directing treasury, budgeting, fundraising, and merchandise ventures."
    },
    {
      "id": "aat",
      "name": "Academic & Activities Training",
      "desc": "Organizing legal workshops, moot court simulations, and scholastic research."
    },
    {
      "id": "ict",
      "name": "Information & Communication Technology",
      "desc": "Managing digital platforms, creative branding, website, and technical systems."
    }
  ],
  "leadershipHistory": [
    {
      "term": "2025 - 2026",
      "director": "Nathania E. Kembuan",
      "theme": "Catalyst of Collaboration & Legal Excellence",
      "isIncumbent": true
    }
  ]
}
```

Saat admin menyimpan, API juga menulis `updatedAt` sebagai Firestore timestamp.

### Koleksi Firestore lain

Pertahankan ID dokumen lama dan tipe field berikut. `createdAt` dan `updatedAt` ditambahkan oleh API saat data baru dibuat.

| Path koleksi | Field yang digunakan aplikasi |
| --- | --- |
| `history/{id}` | `year` (string), `title` (string), `description` (string) |
| `founders/{id}` | `name` (string), `period` (string), `description` (string) |
| `achievements/{id}` | `title` (string), `description` (string), `date` (string), `category` (string), `imageUrl` (string opsional) |
| `proker/{id}` | `title` (string), `description` (string), `status` (`ongoing` atau `archived`), `startDate` (ISO string), `division` (`internal`, `external`, `finance`, `aat`, atau `ict`) |
| `bod/{id}` | `name` (string), `position` (string), `level` (number), `order` (number), `division` (string opsional), `image` (string opsional) |
| `merchandise/{id}` | `name` (string), `description` (string), `price` (number), `image` (string opsional), `whatsappNumber` (string opsional) |
| `members/stats` | `activeMembers` (number), `alumni` (number), `totalMembers` (number) |

Field gambar di Firestore dapat berupa URL atau data URL/base64, mengikuti isi dokumen lama. Pertahankan nilainya saat ekspor/impor.

Ekspor Firestore dari proyek lama lalu impor ke proyek baru dengan ID dokumen tetap. Langkah CLI ada di bagian [Perintah migrasi Firebase](#perintah-migrasi-firebase-lama-ke-baru). Buat admin di **Firebase Authentication** secara terpisah, atau migrasikan akun Authentication memakai Firebase CLI; akun admin tidak berada di koleksi Firestore.

### Perintah migrasi Firebase lama ke baru

Urutan ini mengikuti panduan resmi [memindahkan Firestore antar-project](https://firebase.google.com/docs/firestore/manage-data/move-data) dan [export/import Firestore](https://firebase.google.com/docs/firestore/manage-data/export-import).

> Dibutuhkan Google Cloud CLI (`gcloud`), Firebase CLI, akses Owner atau role Firestore import/export di kedua project, Cloud Storage bucket perantara yang lokasinya sesuai, dan billing aktif (Firebase Blaze) untuk export/import terkelola. Hentikan sementara penulisan ke Firebase lama agar hasil export konsisten. Ganti semua nilai contoh di bawah.

```powershell
# Ekspor semua dokumen dari Firebase lama
gcloud auth login
gcloud config set project OLD_FIREBASE_PROJECT_ID
gcloud firestore export gs://FIRESTORE_MIGRATION_BUCKET --async
gcloud firestore operations list
gcloud firestore operations describe OPERATION_ID
```

Ambil `outputUriPrefix` dari hasil operasi; bagian setelah nama bucket adalah `EXPORT_PREFIX`. Beri project baru akses baca ke bucket perantara, lalu impor:

```powershell
gsutil iam ch serviceAccount:NEW_FIREBASE_PROJECT_ID@appspot.gserviceaccount.com:legacyBucketReader,legacyObjectReader gs://FIRESTORE_MIGRATION_BUCKET
gcloud config set project NEW_FIREBASE_PROJECT_ID
gcloud firestore import gs://FIRESTORE_MIGRATION_BUCKET/EXPORT_PREFIX --async
gcloud firestore operations list
```

Import mempertahankan ID dokumen. Dokumen dengan ID sama di project tujuan akan ditimpa; dokumen tujuan lain yang tidak ada pada export tetap ada. Siapkan composite indexes dan rules di project baru secara terpisah. Pastikan bucket dan database Firestore berada di lokasi yang sesuai serta service account tujuan dapat membaca bucket.

Jika perlu memindahkan akun Authentication juga, ekspor ke file lokal yang aman (jangan commit file tersebut), ambil parameter hash dari Firebase lama > Authentication > Users > Password hash parameters, lalu impor ke project baru. Lihat [Firebase CLI auth:export/auth:import](https://firebase.google.com/docs/cli/auth) untuk format dan algoritme:

```powershell
firebase auth:export .\firebase-users.json --format=json --project=OLD_FIREBASE_PROJECT_ID
firebase auth:import .\firebase-users.json --project=NEW_FIREBASE_PROJECT_ID --hash-algo=scrypt --hash-key="OLD_BASE64_SIGNER_KEY" --salt-separator="OLD_BASE64_SALT_SEPARATOR" --rounds=OLD_ROUNDS --mem-cost=OLD_MEMORY_COST
```

Nilai hash setiap project berbeda dan sensitif. Firebase CLI hanya mengekspor password yang memakai hash SCRYPT; pengguna dengan hash lain perlu reset password atau migrasi dengan metode yang sesuai. Jika hanya perlu akses admin, membuat ulang satu akun admin Email/Password sering lebih sederhana.

Jika memakai Firebase Storage lama, salin objek dengan path yang sama menggunakan [gcloud storage rsync](https://docs.cloud.google.com/sdk/gcloud/reference/storage/rsync). Bucket harus sudah ada di project baru dan akun CLI perlu izin baca/tulis ke kedua bucket:

```powershell
gcloud storage rsync gs://OLD_FIREBASE_BUCKET gs://NEW_FIREBASE_BUCKET --recursive
```

Perbarui URL gambar yang menyimpan nama bucket lama di dokumen Firestore, dan salin rules/storage settings secara terpisah.

### Firebase Security Rules

Kode browser saat ini tidak membaca Firestore atau Firebase Storage secara langsung. Firestore diakses oleh route API melalui Firebase Admin SDK; dokumen dan file publik dibaca melalui route API/Supabase. Karena itu rules klien sebaiknya ditutup:

- Salin isi [`firestore.rules`](../firestore.rules) ke Firebase Console > Firestore Database > Rules, lalu Publish.
- Salin isi [`storage.rules`](../storage.rules) ke Firebase Console > Storage > Rules, lalu Publish.

Firebase mendokumentasikan rules deny-all untuk backend server-only. Firebase Admin/server client libraries melewati Firestore Security Rules, sehingga operasi route API tetap berjalan. Rules ini hanya menolak akses SDK langsung dari browser; route API tetap harus memeriksa autentikasi dan otorisasi sendiri. [Firestore server libraries and rules](https://firebase.google.com/docs/firestore/security/insecure-rules), [Firebase Storage security rules](https://firebase.google.com/docs/rules/insecure-rules).

## 3. Supabase

Untuk konfigurasi baru tanpa migrasi penuh, jalankan [`supabase/schema.sql`](../supabase/schema.sql) di SQL Editor proyek Supabase baru. Ini membuat tabel `resources`, `resource_files`, `publications`, index yang dipakai query aplikasi, serta bucket Storage `resources` dan `publications`.

Di project Supabase baru, ambil URL dan keys dari **Project Settings > API Keys**, serta database connection string dari **Connect**. Isi `SUPABASE_URL` dan `SUPABASE_SECRET_KEY` di `.env.local`/deployment secrets. `SUPABASE_SECRET_KEY` hanya untuk server karena melewati RLS; jangan letakkan di variabel `NEXT_PUBLIC_*`. `SUPABASE_PUBLISHABLE_KEY` belum dipakai oleh aplikasi saat ini. Kode masih menerima `SUPABASE_SERVICE_ROLE_KEY` sebagai fallback untuk deployment lama. Supabase kini merekomendasikan [publishable/secret API keys](https://supabase.com/docs/guides/getting-started/api-keys); legacy `anon`/`service_role` masih berfungsi selama masa transisi. Bucket `resources` dan `publications` disiapkan sebagai public read karena URL file ditampilkan langsung oleh situs; mutasi file dilakukan oleh server API.

### Tabel

- `resources`: `id`, `name`, `description`, `category`, `file_type`, `file_url`, `created_at`, `updated_at`.
- `resource_files`: `id`, `resource_id`, `file_name`, `file_url`, `file_type`, `created_at`. `resource_id` merujuk `resources.id`.
- `publications`: `id`, `title`, `authors`, `year`, `pdf_url`, `created_at`, `updated_at`.

Ekspor/impor tabel dalam urutan `resources`, `resource_files`, lalu `publications`, dengan ID lama tetap. Salin objek Storage pada bucket dan path yang sama. Resources memakai path seperti `pdf/<uuid>-nama-file.pdf`; publications memakai path `pdf/<uuid>-nama-file.pdf`.

URL file di row lama memuat domain proyek Supabase lama. Setelah menyalin objek ke bucket baru, ganti host URL agar mengarah ke `SUPABASE_URL` baru. Contoh format:

```text
https://OLD_PROJECT_REF.supabase.co/storage/v1/object/public/resources/pdf/file.pdf
https://NEW_PROJECT_REF.supabase.co/storage/v1/object/public/resources/pdf/file.pdf
```

Setelah mengisi kedua project ref, perbarui URL pada row yang disalin melalui SQL Editor:

```sql
update public.resource_files
set file_url = replace(file_url, 'https://OLD_PROJECT_REF.supabase.co', 'https://NEW_PROJECT_REF.supabase.co')
where file_url like 'https://OLD_PROJECT_REF.supabase.co/%';

update public.resources
set file_url = replace(file_url, 'https://OLD_PROJECT_REF.supabase.co', 'https://NEW_PROJECT_REF.supabase.co')
where file_url like 'https://OLD_PROJECT_REF.supabase.co/%';

update public.publications
set pdf_url = replace(pdf_url, 'https://OLD_PROJECT_REF.supabase.co', 'https://NEW_PROJECT_REF.supabase.co')
where pdf_url like 'https://OLD_PROJECT_REF.supabase.co/%';
```

Ganti `OLD_PROJECT_REF` dan `NEW_PROJECT_REF` sebelum menjalankan query.

Kode tidak mendefinisikan kebijakan RLS tabel secara penuh. Untuk keamanan, aktifkan RLS pada tabel `resources`, `resource_files`, dan `publications` tanpa memberi policy tulis kepada role publik; route API melakukan mutasi memakai secret key setelah memvalidasi sesi admin Firebase. Storage bucket aplikasi bersifat public-read agar tautan PDF/gambar dapat ditampilkan. Jangan menambahkan policy public upload/delete.

### Perintah migrasi Supabase lama ke baru

Perintah berikut mengikuti panduan resmi [Backup and Restore dengan Supabase CLI](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore): membuat backup logis database lama lalu memulihkannya ke project baru. Perlu Supabase CLI, Docker Desktop, PostgreSQL `psql`, dan database password dari kedua project. Jangan jalankan `schema.sql` terlebih dahulu bila memakai full restore karena schema dan tabel akan ikut dipulihkan.

```powershell
supabase login
$env:OLD_DB_URL = Read-Host "Connection string database Supabase lama"
$env:NEW_DB_URL = Read-Host "Connection string database Supabase baru"

supabase db dump --remote="$env:OLD_DB_URL" -f roles.sql --role-only
supabase db dump --remote="$env:OLD_DB_URL" -f schema.sql
supabase db dump --remote="$env:OLD_DB_URL" -f data.sql --use-copy --data-only -x "storage.buckets_vectors" -x "storage.vector_indexes"

psql --single-transaction --variable ON_ERROR_STOP=1 --file roles.sql --file schema.sql --command "SET session_replication_role = replica" --file data.sql --dbname "$env:NEW_DB_URL"
```

Gunakan koneksi direct bila jaringan mendukung IPv6; jika tidak, gunakan session pooler. Backup database tidak memindahkan file objek Storage, konfigurasi Auth/API keys, Edge Functions, atau beberapa setelan project. Salin object bucket `resources` dan `publications` terpisah; [perintah Storage CLI `cp`](https://supabase.com/docs/reference/cli/supabase-storage-cp) saat ini memerlukan flag experimental:

```powershell
New-Item -ItemType Directory -Force -Path .\supabase-migration\resources, .\supabase-migration\publications
supabase storage cp -r ss:///resources/ .\supabase-migration\resources/ --remote=OLD_SUPABASE_PROJECT_REF --experimental
supabase storage cp -r ss:///publications/ .\supabase-migration\publications/ --remote=OLD_SUPABASE_PROJECT_REF --experimental
supabase storage cp -r .\supabase-migration\resources/ ss:///resources/ --remote=NEW_SUPABASE_PROJECT_REF --experimental
supabase storage cp -r .\supabase-migration\publications/ ss:///publications/ --remote=NEW_SUPABASE_PROJECT_REF --experimental
```

Pastikan bucket dengan nama yang sama tersedia di project tujuan, lalu perbarui host URL file pada row seperti contoh SQL di atas. Bila hanya ingin memindahkan tiga tabel aplikasi, bukan seluruh database, gunakan ekspor/impor CSV per tabel dengan urutan `resources`, `resource_files`, `publications`; pertahankan ID dan periksa sequences setelah impor.

## 4. Pemeriksaan sebelum alih akun

1. Isi `.env.local` dengan project ID dan key dari akun baru.
2. Buat pengguna admin di Firebase Authentication.
3. Pilih satu metode Supabase: jalankan `schema.sql` dan impor tabel aplikasi saja, atau full restore CLI. Salin objek Storage dan periksa RLS/bucket.
4. Impor Firestore beserta ID dokumen lama; migrasikan Auth secara terpisah bila diperlukan.
5. Perbarui URL file yang masih mengarah ke domain proyek lama.
6. Jalankan aplikasi dan periksa login admin, halaman publications, resources, dan gambar/PDF. Pertahankan project lama sampai data dan tautan di project baru sudah terverifikasi.
