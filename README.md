# Sistem Manajemen Armada — Transjakarta (Frontend Technical Test)

Aplikasi web frontend untuk memantau posisi, status, rute, dan trip armada secara *real-time* menggunakan **MBTA V3 REST API** sebagai sumber data publik.

---

## Fitur Utama

- **Daftar Armada (Card Grid)**
  - Menampilkan atribut wajib: **Label kendaraan**, **Status saat ini** (`IN_TRANSIT_TO`, `STOPPED_AT`, `INCOMING_AT`), **Latitude & Longitude**, dan **Waktu update terakhir**.
  - Dilengkapi **badge warna resmi rute** dari API, nama rute, serta alur perjalanan **`Dari → Tujuan`** yang diturunkan dari `directionId`, `route.directionDestinations`, dan `trip.headsign`.
- **Pagination Server-Side**
  - Rentang data yang sedang ditampilkan (contoh: *Menampilkan 1-12 dari 546 data*).
  - Pilihan jumlah data per halaman (`6`, `12`, `24`, `48` — kelipatan 6 agar rata pada grid 1, 2, dan 3 kolom).
  - Informasi total halaman dan tombol navigasi (*Sebelumnya*, nomor halaman dengan elipsis, *Berikutnya*).
  - Proteksi halaman di luar jangkauan (misalnya `?page=999` atau jumlah armada berkurang otomatis diarahkan ke halaman terakhir).
- **Filter Multi-Select Rute & Trip (Infinite Scroll)**
  - Dropdown multi-select untuk **Rute** dan **Trip** dengan pemuatan bertahap (*infinite scroll / lazy load*).
  - **Filter Trip bergantung pada Rute** (`filter[route]`): mencegah pengambilan ribuan trip tanpa konteks, otomatis di-reset saat rute berubah.
  - Pencarian cepat di dalam dropdown dilengkapi tombol **"Muat lebih banyak"** jika hasil belum ada pada batch yang sudah dimuat.
  - **Active Filter Chips** untuk melihat dan menghapus filter aktif satu per satu serta tombol **Reset Filter**.
- **Detail Kendaraan (Popup Modal) + Peta Interaktif (Bonus)**
  - Menampilkan informasi lengkap tanpa duplikasi: Label, Status + kode API, Waktu update terakhir, Latitude & Longitude, alur `Dari → Tujuan`, KPI ringkas (kecepatan `km/jam`, arah mata angin, kapasitas/okupansi), **Data Rute**, dan **Data Trip**.
  - **Peta interaktif Leaflet (OpenStreetMap)** dengan marker dan popup posisi kendaraan (dimuat secara *lazy-load*).
  - Aksi cepat **Salin Koordinat** (dengan notifikasi toast) dan **Buka Google Maps**.
- **Penanganan State Menyeluruh (Loading, Error, Empty, 404)**
  - **Skeleton UI** pada pemuatan awal daftar, opsi dropdown, dan popup detail.
  - **Top Progress Bar** + peredupan halus pada grid saat pindah halaman, ubah filter, atau refresh data.
  - **Indikator pembaruan** pada popup detail saat data cache diperbarui dari server.
  - **Error State** dengan pesan ramah pengguna dalam bahasa Indonesia dan tombol **Coba Lagi**.
  - **Empty State** dengan opsi kembali ke halaman 1 / reset filter, serta halaman **404 Not Found** (`NotFoundPage`).

---

## Teknologi yang Digunakan

| Kategori | Teknologi |
|---|---|
| Core | React 19, TypeScript, Vite |
| Styling & UI | Tailwind CSS v4, shadcn/ui (Radix UI primitives), Hugeicons, Sonner (Toast) |
| Data Fetching & State | TanStack Query v5 (`useQuery`, `useInfiniteQuery`), Axios |
| Routing & URL State | React Router v7 (`useSearchParams`) |
| Peta (Bonus) | Leaflet, React Leaflet v5, OpenStreetMap |
| Kualitas Kode | ESLint, Prettier (`eslint-config-prettier`) |

---

## Cara Menjalankan Aplikasi

### 1. Prasyarat
- Node.js versi **20.11+** (disarankan LTS / terbaru)
- npm

### 2. Clone & Install Dependencies

```bash
git clone <URL_REPOSITORY_ANDA>
cd transjakarta
npm install
```

### 3. Konfigurasi Environment Variable

Salin `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

Isi file `.env`:

```env
VITE_API_BASE_URL=https://api-v3.mbta.com
VITE_MBTA_API_KEY=isi_dengan_api_key_mbta_anda
```

> **Catatan tentang API Key:**
> - Aplikasi tetap dapat berjalan **tanpa** `.env` (otomatis fallback ke `https://api-v3.mbta.com`), tetapi MBTA membatasi permintaan tanpa key (~20 request/menit).
> - Sangat disarankan mendaftar API key gratis di [MBTA V3 API Portal](https://api-v3.mbta.com/portal) untuk mendapatkan batas hingga **1.000 request/menit**.
> - File `.env` sudah masuk di `.gitignore` dan tidak ikut di-commit.

### 4. Jalankan Server Pengembangan

```bash
npm run dev
```

Buka browser di alamat yang ditampilkan terminal (default `http://localhost:5173`).

### Script Lainnya

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan server pengembangan Vite |
| `npm run build` | Type-check TypeScript (`tsc -b`) + build produksi (`vite build`) |
| `npm run preview` | Menjalankan preview hasil build produksi |
| `npm run lint` | Menjalankan ESLint pada seluruh proyek |
| `npm run format` | Memformat kode sumber dengan Prettier |

---

## Arsitektur Aplikasi

Proyek menggunakan arsitektur **layered / type-based** dengan arah dependensi satu arah agar mudah dibaca, dirawat, dan dijelaskan:

```text
pages  →  components  →  queries  →  services  →  http (Axios)  →  MBTA V3 API
  └──────────────────────▶ hooks (URL state)
  └──────────────────────▶ lib & types
```

### Struktur Folder

```text
src/
├── App.tsx                       # Provider (QueryClient, Router, Toaster, Devtools) & Routing
├── main.tsx                      # Entry point aplikasi
├── index.css                     # Tailwind CSS v4, tema shadcn, dan animasi progress bar
├── vite-env.d.ts                 # Deklarasi tipe environment variable
│
├── pages/
│   ├── VehiclesPage.tsx          # Halaman utama: orkestrasi filter, daftar, pagination, dan detail
│   └── NotFoundPage.tsx          # Halaman 404 untuk route tidak dikenal
│
├── components/
│   ├── ui/                       # Komponen dasar shadcn/ui (Radix UI)
│   ├── VehicleFilters.tsx        # Bar filter Rute & Trip + Active Filter Chips
│   ├── VehicleList.tsx           # Penanganan 4 state daftar (skeleton, error, empty, grid)
│   ├── VehicleCard.tsx           # Card armada (memoized) & VehicleCardSkeleton
│   ├── VehicleDetail.tsx         # Modal popup detail kendaraan + indikator pembaruan
│   ├── VehicleMap.tsx            # Peta Leaflet (di-lazy-load dengan React.lazy)
│   ├── RouteBadge.tsx            # Badge warna resmi rute dari API
│   ├── MultiSelect.tsx           # Dropdown multi-select generik + infinite scroll
│   ├── PaginationBar.tsx         # Komponen pagination reusable
│   └── ErrorState.tsx            # Blok error inline + tombol retry
│
├── queries/
│   ├── queryClient.ts            # Konfigurasi default QueryClient (staleTime, smart retry)
│   ├── queryKeys.ts              # Factory query key terpusat
│   ├── vehicle/vehicle.ts        # useVehicles, useVehicleTotal, useVehicle
│   ├── route/route.ts            # useInfiniteRoutes
│   └── trip/trip.ts              # useInfiniteTrips (dependen pada rute terpilih)
│
├── services/
│   ├── http.ts                   # Instance Axios + interceptor API key & error mapping
│   ├── vehicle/vehicle.ts        # getVehicles, getVehicleTotal, getVehicleById + flatten JSON:API
│   ├── route/route.ts            # getRoutes + mapper toRoute
│   └── trip/trip.ts              # getTrips + mapper toTrip
│
├── hooks/
│   └── useVehicleFilters.ts      # Sinkronisasi state page, size, route, trip ke URL query string
│
├── types/
│   ├── jsonapi.ts                # Tipe generik JSON:API (ApiResource, ApiListResponse, dll.)
│   ├── vehicle.ts                # VehicleDto, Vehicle, VehicleFilters, VehicleParams
│   ├── route.ts                  # RouteDto, Route
│   └── trip.ts                   # TripDto, Trip
│
└── lib/
    ├── errors.ts                 # ApiError, pemetaan status HTTP ke pesan Indonesia, isRetryableError
    ├── format.ts                 # Format waktu, koordinat, kecepatan, bearing, okupansi, rute, perjalanan
    ├── pagination.ts             # Parser page[offset] dari link JSON:API
    └── utils.ts                  # Helper cn() (clsx + tailwind-merge)
```

---

## Keunggulan & Keputusan Teknis

### 1. Server-Side Pagination Hemat Request
MBTA V3 API tidak mengembalikan field `total` secara langsung, melainkan menyediakan link JSON:API (`first`, `prev`, `next`, `last`).
- Total data dihitung melalui request ringan (`page[limit]=1&fields[vehicle]=label`) lalu membaca `page[offset]` pada `links.last` (`total = lastOffset + 1`).
- Query total dipisahkan menjadi **`useVehicleTotal({ routes, trips })`** dengan query key terpisah dari `page` dan `size`. Hasilnya, **saat user berpindah halaman atau mengubah ukuran halaman, hanya 1 request daftar yang dipanggil** (total tetap diambil dari cache TanStack Query).

### 2. Pemisahan DTO & Domain Model + Flatten `O(1)`
- Format mentah JSON:API (`attributes` dalam `snake_case`, `relationships`, dan array `included`) ditangani sepenuhnya di layer **`services/`** melalui tipe `*Dto` (`VehicleDto`, `RouteDto`, `TripDto`).
- Array `included` diindeks sekali menjadi `Map` (`indexIncluded`) sehingga pencocokan relasi rute dan trip per kendaraan berjalan dalam kompleksitas **`O(1)`**, bukan pencarian linear berulang.
- Komponen UI hanya menerima model domain yang datar dan bersih (`Vehicle`, `Route`, `Trip`).

### 3. URL Query String sebagai *Single Source of Truth*
- State navigasi (`page`, `size`, `route`, `trip`) disimpan di URL (`/?route=Red,28&page=2&size=12`) melalui satu custom hook **`useVehicleFilters`**.
- Hasil filter dapat dibagikan lewat tautan, bertahan saat *browser refresh*, mendukung tombol *Back/Forward*, dan defensif terhadap parameter URL yang tidak valid.

### 4. Infinite Scroll Modern (React 19) & Smart Cancellation
- `MultiSelect` memanfaatkan **`useInfiniteQuery`** bersama **`IntersectionObserver`** yang dikelola lewat **React 19 ref callback cleanup** sehingga observer tidak dibuat ulang di setiap render dan otomatis dibersihkan saat unmount.
- Seluruh fungsi service meneruskan **`AbortSignal`** dari TanStack Query ke Axios agar request lama otomatis dibatalkan jika user berpindah halaman atau mengganti filter dengan cepat.

### 5. Penanganan Error & Smart Retry
- Axios response interceptor mengubah error HTTP/jaringan menjadi `ApiError` dengan pesan bahasa Indonesia yang mudah dipahami (400, 403, 404, 429, 5xx, timeout, offline).
- `QueryClient` menggunakan `isRetryableError`: retry hanya dijalankan pada error jaringan/timeout/5xx, dan **tidak** mengulang error 4xx yang pasti gagal kembali.

### 6. Optimasi Performa & Pengalaman Pengguna (UX)
- **Lazy-loading Peta:** `VehicleMap` dan bundle CSS/JS Leaflet dimuat menggunakan `React.lazy` + `Suspense` hanya saat popup detail dibuka pertama kali.
- **Popup Detail Instan:** `useVehicle` mengisi `placeholderData` dari cache daftar sehingga modal langsung terisi tanpa jeda kosong, sambil tetap melakukan refetch `GET /vehicles/{id}` di latar belakang dengan indikator **Top Progress Bar** dan label *Memperbarui...*.
- **Transisi Halaman Mulus:** `placeholderData: keepPreviousData` menjaga grid tetap stabil tanpa berkedip saat berpindah halaman.
- **Informasi Ramah Operator:** Data mentah API diterjemahkan menjadi informasi siap baca (`Dari → Tujuan`, kecepatan `km/jam`, arah mata angin, label okupansi, status operasi, serta warna resmi koridor).
