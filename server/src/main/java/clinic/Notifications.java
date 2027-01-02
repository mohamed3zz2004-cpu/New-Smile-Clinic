package clinic;

import jakarta.mail.AuthenticationFailedException;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.InternetAddress;
import java.time.Instant;
import java.util.*;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.HtmlUtils;
import clinic.AccessControl.Allow;
import clinic.AppointmentMail.Kind;
import static clinic.AccessControl.Scope.BOOKING;
import static clinic.Api.*;

@RestController
@RequestMapping("/api/notifications")
class Notifications {
    private final Database db;
    private final Appointments appointments;
    private final JavaMailSenderImpl sender;
    private final String from;
    private final boolean simulated;
    Notifications(Database db, Appointments appointments, @Value("${clinic.smtp.host}") String host,
                  @Value("${clinic.smtp.port}") int port, @Value("${clinic.smtp.user}") String user,
                  @Value("${clinic.smtp.password}") String password, @Value("${clinic.smtp.from}") String from) {
        this.db = db;
        this.appointments = appointments;
        this.from = (from.isBlank() ? user : from).trim();
        this.simulated = host.isBlank() && user.isBlank() && password.isBlank() && from.isBlank();
        if (host.isBlank() || user.isBlank() || password.isBlank()) {
            sender = null;
            return;
        }
        sender = new JavaMailSenderImpl();
        sender.setHost(host.trim());
        sender.setPort(port);
        sender.setUsername(user.trim());
        sender.setPassword(password);
        Properties props = sender.getJavaMailProperties();
        props.put("mail.smtp.auth", "true");
        props.put("mail.smtp.ssl.checkserveridentity", "true");
        props.put("mail.smtp.ssl.enable", String.valueOf(port == 465));
        props.put("mail.smtp.starttls.enable", String.valueOf(port != 465));
        props.put("mail.smtp.starttls.required", String.valueOf(port != 465));
        for (String key : List.of("connectiontimeout","timeout","writetimeout")) props.put("mail.smtp."+key, "5000");
    }

    // Admin-only check. Authenticate over TLS without sending a message or returning credentials.
    @PostMapping("/smtp/check") @Allow(perMinute=3)
    Object check() {
        String status = simulated ? "simulated" : "incomplete";
        if (sender != null) {
            try {
                new InternetAddress(from, true).validate();
                sender.testConnection();
                status = "connected";
            } catch (jakarta.mail.internet.AddressException ex) {
                status = "invalid_sender";
            } catch (AuthenticationFailedException ex) {
                status = "authentication_failed";
            } catch (MessagingException ex) {
                status = "connection_failed";
            }
        }
        return data(Map.of("status", status));
    }

    record Log(String id, String appointmentId, String recipientEmail, String recipientName, String subject,
               String sentAt, String status, String previewHtml) {}

    private String escape(Object value) { return HtmlUtils.htmlEscape(value.toString(), "UTF-8"); }
    Log confirm(Map<String,Object> a) {
        return send(a,Kind.CONFIRMATION,Map.of());
    }

    Log send(Map<String,Object> a, Kind kind, Map<String,Object> job) {
        String name = (String) a.get("patientName");
        String email = (String) a.get("patientEmail");
        String title = switch (kind) {
            case CONFIRMATION -> "تأكيد حجز موعدك";
            case REMINDER -> "تذكير بموعدك";
            case RESCHEDULED -> "تعديل موعدك";
            case CANCELLED -> "إلغاء حجزك";
        };
        String subject = title + " في عيادة نيو سمايل لطب الأسنان [" + a.get("bookingReference") + "]";
        String intro = switch (kind) {
            case CONFIRMATION -> "تم تأكيد حجزك.";
            case REMINDER -> "نذكّرك بموعدك القادم. إذا تعذّر عليك الحضور، يُرجى التواصل مع العيادة.";
            case RESCHEDULED -> "تم تعديل حجزك. كان الموعد السابق يوم " + job.get("previousDate")
                + " الساعة " + job.get("previousTime") + " بتوقيت القاهرة. إليك التفاصيل الجديدة.";
            case CANCELLED -> "تم إلغاء حجزك. لا يلزم الحضور في الموعد الموضح أدناه. يمكنك التواصل معنا لحجز موعد آخر.";
        };
        String label = switch (kind) {
            case RESCHEDULED -> "الموعد الجديد";
            case CANCELLED -> "الموعد الملغى";
            default -> "الموعد";
        };
        // Send only the details needed for the visit. Keep treatment and billing out of email.
        String address = "القاهرة - مدينة السلام - مساكن القاهرة ( و ) - أمام نادي سانتوس الرياضي";
        String phones = "01155518321 / 01224032936";
        String plain = """
            عيادة نيو سمايل لطب الأسنان
            أهلاً %s، %s
            رقم الحجز %s
            الطبيب %s
            %s بتوقيت القاهرة %s الساعة %s
            عنوان العيادة %s
            للتواصل %s
            """.formatted(name, intro, a.get("bookingReference"), a.get("dentistName"),label,
                a.get("appointmentDate"), a.get("timeSlot"), address, phones);
        String html = """
            <!doctype html><html lang="ar" dir="rtl"><body dir="rtl" style="font-family:Arial,sans-serif;color:#0f172a;background:#f0f9ff;padding:18px">
            <div style="max-width:540px;margin:auto;background:white;padding:24px;border-radius:16px;line-height:1.7">
            <h2 style="color:#0369a1">نيو سمايل لطب الأسنان</h2>
            <p>أهلاً %s، %s</p>
            <p>رقم الحجز <strong dir="ltr">%s</strong></p><p>الطبيب <bdi>%s</bdi></p>
            <p>%s بتوقيت القاهرة <strong dir="ltr">%s</strong> الساعة <strong dir="ltr">%s</strong></p>
            <hr style="border:0;border-top:1px solid #cbd5e1">
            <p>عنوان العيادة<br>%s</p><p>للتواصل <span dir="ltr">%s</span></p></div></body></html>
            """.formatted(escape(name),escape(intro),escape(a.get("bookingReference")),escape(a.get("dentistName")),label,
                escape(a.get("appointmentDate")),escape(a.get("timeSlot")),address,phones);
        String status = simulated ? "simulated" : "failed";
        if (sender != null) {
            try {
                sender.send(message -> {
                    var helper = new MimeMessageHelper(message, true, "UTF-8");
                    helper.setValidateAddresses(true);
                    helper.setFrom(from, "New Smile Dental Clinic");
                    helper.setTo(email);
                    helper.setSubject(subject);
                    helper.setText(plain,html);
                });
                status = "sent";
            } catch (Exception ex) {
                status = "failed";
                LoggerFactory.getLogger(Notifications.class).warn("Booking email delivery failed ({})", ex.getClass().getSimpleName());
            }
        }
        var log = new Log(id("mail"),(String) a.get("id"),email,name,subject,Instant.now().toString(),status,html);
        try {
            db.jdbc().update("""
                INSERT INTO email_log (id,appointmentId,recipientEmail,recipientName,subject,sentAt,status,previewHtml,eventType)
                VALUES (?,?,?,?,?,?,?,?,?)
                """,log.id,log.appointmentId,email,name,subject,log.sentAt,status,html,kind.name());
        } catch (org.springframework.dao.DataAccessException ex) {
            LoggerFactory.getLogger(Notifications.class).warn("Could not store delivery status");
        }
        return log;
    }
    @GetMapping("/emails")
    Object emails() { return list(db.query("SELECT * FROM email_log ORDER BY sentAt DESC")); }
    @GetMapping("/emails/{id}")
    Object email(@PathVariable String id) {
        return data(db.one("SELECT * FROM email_log WHERE appointmentId=? ORDER BY sentAt DESC OFFSET 0 ROWS FETCH NEXT 1 ROWS ONLY", id));
    }
    @PostMapping("/resend/{id}") @Allow(value=BOOKING,perMinute=5)
    Object resend(@PathVariable String id) {
        var a = appointments.get(id);
        if ("Cancelled".equals(a.get("status")) || "Completed".equals(a.get("status")))
            throw error(409, "Appointment is no longer active");
        var mail = confirm(a);
        return Map.of("success",true,"message",mail.status(),"data",mail);
    }
}
