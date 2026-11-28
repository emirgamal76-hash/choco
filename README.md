# ChocoStore

Toko rank, crate keys, dan shards untuk server Minecraft ChocoSMP (`chocomc.my.id`).
Order dari web otomatis membuka ticket di Discord lewat bot.

## Isi
- `index.html` : website toko (satu file, tanpa build)
- `bot/` : bot Discord + API (Node.js, discord.js v14)

## Pasang website
1. Upload `index.html` ke hosting (GitHub Pages, Netlify, Vercel, dll).
2. Buka `index.html`, cari `const API_URL=""` lalu isi dengan alamat API bot, contoh `https://api.chocostore.id`.

## Pasang bot
1. Buat bot di Discord Developer Portal, aktifkan **Server Members Intent**, lalu invite ke server dengan izin **Manage Channels**.
2. Masuk folder `bot`, salin `.env.example` jadi `.env`, lalu isi semua nilainya.
3. Jalankan:
   ```
   cd bot
   npm install
   npm start
   ```
4. Pasang HTTPS (misalnya Nginx atau Cloudflare) di depan port bot. Isi `ALLOWED_ORIGIN` dengan domain website.

## Cara kerja
Pembeli checkout di web, lalu bot membuat channel `ticket-username-ID` yang hanya bisa dilihat staff dan pembeli (kalau username Discord-nya diisi). Staff bisa menutup ticket lewat tombol **Close ticket**.
