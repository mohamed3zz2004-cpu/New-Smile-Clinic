package clinic;

import java.time.*;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.support.TransactionTemplate;
import static clinic.AppointmentMail.*;

@Component
class MailDispatcher {
    private final Database db;
    private final Appointments appointments;
    private final Notifications notifications;
    private final TransactionTemplate transaction;

    MailDispatcher(Database db, Appointments appointments, Notifications notifications, PlatformTransactionManager manager) {
        this.db = db;
        this.appointments = appointments;
        this.notifications = notifications;
        transaction = new TransactionTemplate(manager);
        transaction.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    @TransactionalEventListener
    public void afterCommit(Job job) {
        dispatch(job, Clock.systemUTC());
    }

    @Scheduled(fixedDelay=15000)
    public void poll() {
        processDue(Clock.systemUTC());
    }

    void processDue(Clock clock) {
        for (var row : db.query("""
            SELECT appointmentId,eventType FROM appointment_mail WHERE dueAt<=? ORDER BY dueAt OFFSET 0 ROWS FETCH NEXT 100 ROWS ONLY
            """,clock.millis())) {
            dispatch(new Job((String)row.get("appointmentId"), Kind.valueOf((String)row.get("eventType"))),clock);
        }
    }

    private void dispatch(Job job, Clock clock) {
        try {
            transaction.executeWithoutResult(tx -> {
                // Serialize with moves, cancellations and any other worker, then re-read the job.
                db.lock("appointments","id=?",job.id());
                deliver(job, clock.instant());
            });
        } catch (RuntimeException ex) {
            // The saved change must not be reported as failed if mail processing is unavailable.
            LoggerFactory.getLogger(MailDispatcher.class).error("Could not process {} ({})",job.kind(),ex.getClass().getSimpleName());
        }
    }

    private void deliver(Job job, Instant now) {
        var jobs = db.query("""
            SELECT * FROM appointment_mail WHERE appointmentId=? AND eventType=? AND dueAt<=?
            """,job.id(),job.kind().name(),now.toEpochMilli());
        if (jobs.isEmpty()) return;
        var row = jobs.getFirst();
        var visit = appointments.get(job.id());
        var start = start((LocalDate)visit.get("appointmentDate"), (String)visit.get("timeSlot"));
        var status = (String)visit.get("status");
        boolean valid = job.kind() == Kind.CANCELLED ? "Cancelled".equals(status)
            : ("Confirmed".equals(status) || "Pending".equals(status)) && start.isAfter(now);
        if (valid && job.kind() == Kind.REMINDER) {
            Instant due = start.minus(Duration.ofHours(24));
            if (due.isAfter(now)) {
                defer(job, due, 0);
                return;
            }
            valid = !Instant.parse((String)visit.get("createdAt")).isAfter(due);
        }
        if (valid) {
            var log = notifications.send(visit,job.kind(),row);
            int attempts = (int)row.get("attempts") + 1;
            if ("failed".equals(log.status()) && attempts < 4) {
                long minutes = switch (attempts) { case 1 -> 1; case 2 -> 5; default -> 15; };
                defer(job,now.plus(Duration.ofMinutes(minutes)),attempts);
                return;
            }
        }
        db.jdbc().update("DELETE FROM appointment_mail WHERE appointmentId=? AND eventType=?",job.id(),job.kind().name());
    }

    private void defer(Job job, Instant due, int attempts) {
        db.jdbc().update("UPDATE appointment_mail SET dueAt=?,attempts=? WHERE appointmentId=? AND eventType=?",
            due.toEpochMilli(),attempts,job.id(),job.kind().name());
    }
}
