# Konfigurasi Email Reset Password

Fitur `Lupa Kata Sandi` membuat token reset terlebih dahulu, lalu mengirim tautan melalui provider email. Untuk keamanan, API tetap menampilkan pesan generik walaupun provider belum dikonfigurasi atau pengiriman gagal. Detail kegagalan dicatat di log backend.

## Opsi paling sederhana: Gmail SMTP

1. Gunakan alamat Gmail yang akan menjadi pengirim.
2. Aktifkan verifikasi 2 langkah pada akun Google.
3. Buat **App Password** Google (bukan password login biasa).
4. Isi `backend/.env`:

```env
EMAIL_PROVIDER="smtp"
EMAIL_FROM="akunanda@gmail.com"
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="akunanda@gmail.com"
SMTP_PASS="16-karakter-app-password"
```

Jangan menambahkan spasi pada App Password. Setelah mengubah `.env`, restart backend.

## Opsi Resend

1. Buat API key di Resend.
2. Verifikasi domain pengirim atau gunakan alamat pengirim yang sudah diverifikasi.
3. Isi:

```env
EMAIL_PROVIDER="resend"
EMAIL_FROM="no-reply@domain-yang-sudah-diverifikasi.com"
RESEND_API_KEY="re_..."
```

## Opsi Brevo

1. Buat SMTP/API key di Brevo.
2. Verifikasi sender email.
3. Isi:

```env
EMAIL_PROVIDER="brevo"
EMAIL_FROM="sender-yang-sudah-diverifikasi@example.com"
BREVO_API_KEY="..."
```

## Pengujian

Setelah backend direstart, gunakan email akun `User` non-dummy yang benar-benar terdaftar. Periksa:

- inbox dan folder Spam/Junk;
- terminal/log backend untuk pesan `[auth] Reset token dibuat...`;
- alamat `EMAIL_FROM` harus sama dengan sender yang diizinkan provider.

Akun demo dengan `isDummy=true` memang tidak akan menerima email reset.
