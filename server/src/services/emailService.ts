import nodemailer from 'nodemailer';
import { Appointment, Patient, Service, Dentist, Invoice } from '../types/index.js';

export interface SentEmailLog {
  id: string;
  appointmentId: string;
  recipientEmail: string;
  recipientName: string;
  subject: string;
  sentAt: string;
  status: 'sent' | 'simulated' | 'failed';
  previewHtml: string;
}

const sentEmailsStore: SentEmailLog[] = [];

// Initialize nodemailer transporter
function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  }

  return null;
}

const transporter = createTransporter();

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function generateBookingEmailHtml(data: {
  appointment: Appointment;
  patient: Patient;
  service?: Service;
  dentist?: Dentist;
  invoice?: Invoice;
}): { subject: string; html: string } {
  const { appointment, patient, service, dentist } = data;

  const doctorName = dentist?.nameAr || dentist?.name || appointment.dentistName || 'طبيب العيادة';
  const serviceName = service?.nameAr || service?.name || appointment.serviceName || 'كشف أسنان';
  const priceEgp = service?.price || appointment.price || 400;

  const isConsultation = 
    service?.id === 'srv-1' || 
    service?.slug === 'clinical-dental-consultation' || 
    (service?.nameAr && service.nameAr.includes('الكشف')) ||
    (service?.name && service.name.toLowerCase().includes('consultation')) ||
    (appointment.serviceName && appointment.serviceName.includes('الكشف')) ||
    (appointment.serviceName && appointment.serviceName.toLowerCase().includes('consultation'));

  const feeLabel = isConsultation ? 'سعر الكشف الطبي:' : 'تكلفة الخدمة / الإجراء:';
  const feeValue = isConsultation 
    ? `${priceEgp.toLocaleString()} جنيه مصري` 
    : '«يُحدد السعر بعد الفحص الطبي»';

  const subject = `تأكيد حجز موعدك في عيادة نيو سمايل لطب الأسنان [${appointment.bookingReference}]`;

  const html = `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f1f5f9; margin: 0; padding: 20px; direction: rtl; }
    .container { max-width: 620px; margin: 0 auto; background: #ffffff; border-radius: 24px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; }
    .header { background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%); padding: 35px 30px; text-align: center; color: #ffffff; }
    .header h1 { margin: 0 0 8px; font-size: 24px; font-weight: 800; letter-spacing: -0.5px; }
    .header p { margin: 0; font-size: 13px; opacity: 0.9; }
    .badge { display: inline-block; background: rgba(255,255,255,0.2); backdrop-filter: blur(5px); border: 1px solid rgba(255,255,255,0.3); padding: 5px 16px; border-radius: 50px; font-size: 12px; font-weight: bold; margin-bottom: 12px; }
    .content { padding: 30px; color: #1e293b; }
    .greeting { font-size: 16px; margin-bottom: 20px; font-weight: bold; }
    .greeting span { color: #0284c7; }
    .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 18px; padding: 20px; margin-bottom: 25px; }
    .ref-box { background: #ecfeff; border: 1px dashed #06b6d4; border-radius: 12px; padding: 12px; text-align: center; margin-bottom: 18px; }
    .ref-title { font-size: 11px; color: #0891b2; font-weight: bold; text-transform: uppercase; margin-bottom: 4px; }
    .ref-code { font-family: monospace; font-size: 20px; font-weight: 900; color: #0e7490; letter-spacing: 1.5px; }
    .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #edf2f7; font-size: 13px; }
    .detail-row:last-child { border-bottom: none; }
    .detail-label { color: #64748b; font-weight: 600; }
    .detail-value { color: #0f172a; font-weight: 700; text-align: left; }
    .instructions { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 14px; padding: 16px; margin-bottom: 25px; }
    .instructions h4 { margin: 0 0 6px; font-size: 13px; color: #166534; font-weight: 800; }
    .instructions p { margin: 0; font-size: 12px; color: #15803d; line-height: 1.6; }
    .clinic-info { background: #f8fafc; border-radius: 14px; padding: 16px; font-size: 12px; color: #475569; line-height: 1.6; border: 1px solid #e2e8f0; margin-bottom: 25px; }
    .clinic-info strong { color: #0f172a; }
    .footer { text-align: center; padding: 20px 30px; background: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="badge">تأكيد حجز موعد مؤكد ✓</div>
      <h1>عيادة نيو سمايل لطب وجراحة الأسنان</h1>
      <p>New Smile Dental Clinic & Implant Center - Cairo</p>
    </div>

    <div class="content">
      <div class="greeting">
        أهلاً بك <span>${escapeHtml(patient.firstName)} ${escapeHtml(patient.lastName)}</span>،
      </div>
      <p style="font-size: 13px; color: #475569; line-height: 1.6; margin-top: 0;">
        يسعدنا إبلاغك بأنه تم تأكيد حجز موعدك بنجاح لدى عيادتنا. تفاصيل الزيارة مدرجة أدناه:
      </p>

      <div class="ref-box">
        <div class="ref-title">رقم الحجز المرجعي</div>
        <div class="ref-code">#${appointment.bookingReference}</div>
      </div>

      <div class="card">
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 10px 0; color: #64748b; font-weight: 600;">اسم المريض:</td>
            <td style="padding: 10px 0; color: #0f172a; font-weight: 700; text-align: left;">${escapeHtml(patient.firstName)} ${escapeHtml(patient.lastName)}</td>
          </tr>
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 10px 0; color: #64748b; font-weight: 600;">الطبيب المعالج:</td>
            <td style="padding: 10px 0; color: #0284c7; font-weight: 800; text-align: left;">${escapeHtml(doctorName)}</td>
          </tr>
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 10px 0; color: #64748b; font-weight: 600;">الخدمة / الإجراء:</td>
            <td style="padding: 10px 0; color: #0f172a; font-weight: 700; text-align: left;">${escapeHtml(serviceName)}</td>
          </tr>
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 10px 0; color: #64748b; font-weight: 600;">تاريخ الموعد:</td>
            <td style="padding: 10px 0; color: #0f172a; font-weight: 700; text-align: left;">${appointment.appointmentDate}</td>
          </tr>
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 10px 0; color: #64748b; font-weight: 600;">توقيت الكشف:</td>
            <td style="padding: 10px 0; color: #0f172a; font-weight: 700; text-align: left;">${appointment.timeSlot}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #64748b; font-weight: 600;">${feeLabel}</td>
            <td style="padding: 10px 0; color: #16a34a; font-weight: 800; text-align: left;">${feeValue}</td>
          </tr>
        </table>
      </div>

      <div class="instructions">
        <h4>تعليمات هامة قبل الحضور:</h4>
        <p>
          • يرجى التكرم بالحضور قبل الموعد المحدد بـ 10 دقائق لفتح الملف الطبي.<br>
          • في حال الرغبة في تعديل أو إلغاء الموعد، يرجى إخطار العيادة هاتفياً قبل الموعد بـ 24 ساعة على الأقل.
        </p>
      </div>

      <div class="clinic-info">
        <strong>عنوان العيادة:</strong><br>
        القاهرة - مدينة السلام - مساكن القاهرة ( و ) - أمام نادي سانتوس الرياضي.<br><br>
        <strong>أرقام الهاتف والحجز:</strong><br>
        01155518321 &nbsp;/&nbsp; 01224032936
      </div>
    </div>

    <div class="footer">
      جميع الحقوق محفوظة © 2026 عيادة نيو سمايل لطب وجراحة الأسنان.<br>
      هذه الرسالة تم إنشاؤها وتأكيدها آلياً عبر نظام حجز العيادة الإلكتروني.
    </div>
  </div>
</body>
</html>
  `.trim();

  return { subject, html };
}

export async function sendBookingConfirmationEmail(data: {
  appointment: Appointment;
  patient: Patient;
  service?: Service;
  dentist?: Dentist;
  invoice?: Invoice;
}): Promise<SentEmailLog> {
  const { subject, html } = generateBookingEmailHtml(data);
  const recipientEmail = data.patient.email;
  const recipientName = `${data.patient.firstName} ${data.patient.lastName}`;

  let status: SentEmailLog['status'] = 'simulated';
  if (transporter) {
    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: { address: recipientEmail, name: recipientName },
        subject,
        html,
      });
      status = 'sent';
    } catch {
      status = 'failed';
      console.error('[EmailService] SMTP delivery failed');
    }
  }

  const logEntry: SentEmailLog = {
    id: `mail-${Date.now()}`,
    appointmentId: data.appointment.id,
    recipientEmail,
    recipientName,
    subject,
    sentAt: new Date().toISOString(),
    status,
    previewHtml: html,
  };

  sentEmailsStore.unshift(logEntry);
  if (sentEmailsStore.length > 50) sentEmailsStore.pop();

  return logEntry;
}

export function getSentEmails(): SentEmailLog[] {
  return [...sentEmailsStore];
}

export function getSentEmailByAppointmentId(appointmentId: string): SentEmailLog | undefined {
  return sentEmailsStore.find(
    (e) => e.appointmentId === appointmentId
  );
}
