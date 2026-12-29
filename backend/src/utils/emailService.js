const nodemailer = require('nodemailer');

const EMAIL_TIMEOUT_MS = 8000;

const escapeHtml = (value) =>
  String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

const getProvider = () => {
  const configured = String(process.env.EMAIL_PROVIDER || 'auto').trim().toLowerCase();
  if (['resend', 'brevo', 'smtp'].includes(configured)) return configured;
  return 'auto';
};

const hasResendConfig = () => Boolean(process.env.RESEND_API_KEY);
const hasBrevoConfig = () => Boolean(process.env.BREVO_API_KEY);
const hasSmtpConfig = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

/**
 * Mengirim email reset password melalui Resend API, Brevo API, atau SMTP Nodemailer
 * dengan timeout maksimal 8 detik dan penanganan error aman (tidak pernah menjatuhkan server).
 */
const sendResetPasswordEmail = async ({ to, namaLengkap, resetUrl }) => {
  const provider = getProvider();
  const fromEmail = process.env.EMAIL_FROM || process.env.SMTP_USER || '';
  const subject = 'Atur Ulang Kata Sandi — Halal Channel';
  const safeName = escapeHtml(namaLengkap || 'Pengguna');
  const safeResetUrl = escapeHtml(resetUrl);
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1e293b;">
      <h2 style="color: #1b6a54;">Permintaan Atur Ulang Kata Sandi</h2>
      <p>Halo <strong>${safeName}</strong>,</p>
      <p>Kami menerima permintaan untuk mengatur ulang kata sandi akun Halal Channel Anda.</p>
      <p style="margin: 24px 0;">
        <a href="${safeResetUrl}" style="background:#1b6a54;color:#f9f6ef;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:bold;display:inline-block;">
          Atur Ulang Kata Sandi
        </a>
      </p>
      <p style="font-size: 13px; color: #64748b;">
        Tautan ini hanya berlaku selama <strong>15 menit</strong> dan hanya dapat digunakan satu kali.
         Jika Anda tidak meminta pengaturan ulang kata sandi, abaikan email ini.
       </p>
       <p style="font-size: 12px; color: #94a3b8; word-break: break-all;">Atau salin tautan: ${safeResetUrl}</p>
     </div>
   `;

  try {
    if (!fromEmail) {
      console.error('[emailService] EMAIL_FROM belum dikonfigurasi.');
      return { sent: false, provider, error: 'EMAIL_FROM belum dikonfigurasi' };
    }

    // Provider dapat dipaksa dengan EMAIL_PROVIDER. Mode auto menjaga kompatibilitas lama.
    const useResend = provider === 'resend' || (provider === 'auto' && hasResendConfig());
    const useBrevo = provider === 'brevo' || (provider === 'auto' && !hasResendConfig() && hasBrevoConfig());
    const useSmtp = provider === 'smtp' || (provider === 'auto' && !hasResendConfig() && !hasBrevoConfig() && hasSmtpConfig());

    if (provider === 'resend' && !hasResendConfig()) {
      return { sent: false, provider, error: 'RESEND_API_KEY belum dikonfigurasi' };
    }
    if (provider === 'brevo' && !hasBrevoConfig()) {
      return { sent: false, provider, error: 'BREVO_API_KEY belum dikonfigurasi' };
    }
    if (provider === 'smtp' && !hasSmtpConfig()) {
      return { sent: false, provider, error: 'SMTP_HOST/SMTP_USER/SMTP_PASS belum lengkap' };
    }

    // 1. Resend HTTPS API
    if (useResend) {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [to],
          subject,
          html,
        }),
        signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
      });
      if (!response.ok) {
        const text = await response.text().catch(() => '');
        console.error('[emailService] Resend gagal:', response.status, text);
        return { sent: false, provider: 'resend', error: `HTTP ${response.status}` };
      }
      return { sent: true, provider: 'resend' };
    }

    // 2. Brevo HTTPS API
    if (useBrevo) {
      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender: { name: 'Halal Channel', email: fromEmail },
          to: [{ email: to, name: namaLengkap || to }],
          subject,
          htmlContent: html,
        }),
        signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
      });
      if (!response.ok) {
        const text = await response.text().catch(() => '');
        console.error('[emailService] Brevo gagal:', response.status, text);
        return { sent: false, provider: 'brevo', error: `HTTP ${response.status}` };
      }
      return { sent: true, provider: 'brevo' };
    }

    // 3. SMTP Nodemailer
    if (useSmtp) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
        connectionTimeout: EMAIL_TIMEOUT_MS,
        greetingTimeout: EMAIL_TIMEOUT_MS,
        socketTimeout: EMAIL_TIMEOUT_MS,
      });

      await transporter.sendMail({
        from: `"Halal Channel" <${fromEmail}>`,
        to,
        subject,
        html,
      });
      return { sent: true, provider: 'smtp' };
    }

    // Tidak ada kredensial email terpasang
    const error = 'Tidak ada provider email yang dikonfigurasi';
    console.warn('[emailService] %s. Isi EMAIL_PROVIDER + kredensial email di backend/.env.', error);
    return { sent: false, provider: 'none', error };
  } catch (err) {
    console.error('[emailService] Gagal mengirim email reset password:', err.message);
    return { sent: false, provider, error: err.message };
  }
};

module.exports = { sendResetPasswordEmail };
