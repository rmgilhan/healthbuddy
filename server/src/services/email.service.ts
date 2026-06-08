import nodemailer, { type Transporter } from 'nodemailer'

let transporter: Transporter | null = null

/**
 * Lazily initialise the transporter once.
 * Supports any SMTP provider (Gmail, Outlook, SendGrid, Mailgun, etc.)
 * as well as Ethereal (auto-created test account when no env vars are set).
 */
async function getTransporter(): Promise<Transporter> {
  if (transporter) return transporter

  const host = process.env.SMTP_HOST
  const port = Number(process.env.SMTP_PORT ?? 587)
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS

  if (host && user && pass) {
    // Production / real SMTP
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,   // true for port 465 (SSL), false for 587 (STARTTLS)
      auth: { user, pass },
    })
    console.log(`[EmailService] Using SMTP: ${host}:${port} as ${user}`)
  } else {
    // Development fallback — Ethereal catches all mail, nothing is delivered
    const testAccount = await nodemailer.createTestAccount()
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    })
    console.log(
      '[EmailService] No SMTP env vars found — using Ethereal test account.',
      `\n  Preview emails at: https://ethereal.email (login: ${testAccount.user})`,
    )
  }

  return transporter
}

export interface SendEmailOptions {
  to: string
  subject: string
  html: string
}

/**
 * Send a single email. Logs the Ethereal preview URL in development.
 * Failures are caught and logged — they must not crash the cron job.
 */
export async function sendEmail(options: SendEmailOptions): Promise<void> {
  try {
    const t = await getTransporter()
    const from = process.env.SMTP_FROM ?? process.env.SMTP_USER ?? 'HealthBuddy <no-reply@healthbuddy.app>'

    const info = await t.sendMail({
      from,
      to: options.to,
      subject: options.subject,
      html: options.html,
    })

    // In development, log the Ethereal preview link
    const previewUrl = nodemailer.getTestMessageUrl(info)
    if (previewUrl) {
      console.log(`[EmailService] Preview: ${previewUrl}`)
    } else {
      console.log(`[EmailService] Sent to ${options.to} — messageId: ${info.messageId}`)
    }
  } catch (err) {
    console.error(`[EmailService] Failed to send email to ${options.to}:`, err)
  }
}

// ── HTML templates ────────────────────────────────────────────────────────────

export function buildAppointmentEmail(params: {
  userName: string
  doctorName: string
  date: string
  time: string
  reason?: string
}): { subject: string; html: string } {
  const subject = `HealthBuddy Reminder: Appointment with ${params.doctorName} in 1 hour`
  const html = `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:560px;margin:0 auto;background:#f0f9ff;border-radius:12px;overflow:hidden;">
      <div style="background:#0d9488;padding:24px 32px;">
        <h1 style="margin:0;color:#fff;font-size:20px;">🏥 HealthBuddy Reminder</h1>
      </div>
      <div style="padding:32px;background:#fff;">
        <p style="margin:0 0 8px;color:#1e293b;font-size:16px;">Hi <strong>${params.userName}</strong>,</p>
        <p style="color:#475569;font-size:15px;line-height:1.6;">
          This is a reminder that you have an upcoming appointment in approximately <strong>1 hour</strong>.
        </p>
        <div style="background:#f0f9ff;border-left:4px solid #0d9488;border-radius:8px;padding:16px 20px;margin:24px 0;">
          <p style="margin:0 0 6px;color:#1e293b;font-weight:600;">📅 Appointment Details</p>
          <p style="margin:4px 0;color:#475569;font-size:14px;"><strong>Doctor:</strong> ${params.doctorName}</p>
          <p style="margin:4px 0;color:#475569;font-size:14px;"><strong>Date:</strong> ${params.date}</p>
          <p style="margin:4px 0;color:#475569;font-size:14px;"><strong>Time:</strong> ${params.time}</p>
          ${params.reason ? `<p style="margin:4px 0;color:#475569;font-size:14px;"><strong>Reason:</strong> ${params.reason}</p>` : ''}
        </div>
        <p style="color:#94a3b8;font-size:13px;">Please make sure you are prepared and on time.</p>
      </div>
      <div style="padding:16px 32px;background:#f8fafc;text-align:center;">
        <p style="margin:0;color:#94a3b8;font-size:12px;">HealthBuddy — Your personal health companion</p>
      </div>
    </div>
  `
  return { subject, html }
}

export function buildMedicationEmail(params: {
  userName: string
  medName: string
  frequency: string
  time: string
}): { subject: string; html: string } {
  const subject = `HealthBuddy Reminder: Time to take ${params.medName}`
  const html = `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:560px;margin:0 auto;background:#f0f9ff;border-radius:12px;overflow:hidden;">
      <div style="background:#0d9488;padding:24px 32px;">
        <h1 style="margin:0;color:#fff;font-size:20px;">💊 HealthBuddy Reminder</h1>
      </div>
      <div style="padding:32px;background:#fff;">
        <p style="margin:0 0 8px;color:#1e293b;font-size:16px;">Hi <strong>${params.userName}</strong>,</p>
        <p style="color:#475569;font-size:15px;line-height:1.6;">
          It's almost time to take your medication.
        </p>
        <div style="background:#f0f9ff;border-left:4px solid #0d9488;border-radius:8px;padding:16px 20px;margin:24px 0;">
          <p style="margin:0 0 6px;color:#1e293b;font-weight:600;">💊 Medication Details</p>
          <p style="margin:4px 0;color:#475569;font-size:14px;"><strong>Medicine:</strong> ${params.medName}</p>
          <p style="margin:4px 0;color:#475569;font-size:14px;"><strong>Frequency:</strong> ${params.frequency}</p>
          <p style="margin:4px 0;color:#475569;font-size:14px;"><strong>Scheduled time:</strong> ${params.time}</p>
        </div>
        <p style="color:#94a3b8;font-size:13px;">Stay consistent with your medication schedule for the best results.</p>
      </div>
      <div style="padding:16px 32px;background:#f8fafc;text-align:center;">
        <p style="margin:0;color:#94a3b8;font-size:12px;">HealthBuddy — Your personal health companion</p>
      </div>
    </div>
  `
  return { subject, html }
}
