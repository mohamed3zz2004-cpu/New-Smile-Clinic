package clinic;

import java.time.*;
import java.util.Map;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;
import static clinic.Api.CAIRO;

@Component
class AppointmentMail {
    enum Kind { CONFIRMATION, REMINDER, RESCHEDULED, CANCELLED }
    record Job(String id, Kind kind) {}
    private final Database db;
    private final ApplicationEventPublisher events;

    AppointmentMail(Database db, ApplicationEventPublisher events) {
        this.db = db;
        this.events = events;
    }

    static Instant start(LocalDate date, String time) {
        return date.atTime(LocalTime.parse(time)).atZone(CAIRO).toInstant();
    }

    // Called inside the appointment transaction. A rollback also removes the mail work.
    void schedule(String id, LocalDate date, String time) {
        Instant due = start(date, time).minus(Duration.ofHours(24));
        if (!due.isBefore(Instant.now())) {
            db.jdbc().update("INSERT INTO appointment_mail (appointmentId,eventType,dueAt) VALUES (?,'REMINDER',?)",
                id, due.toEpochMilli());
        }
    }

    void clear(String id) {
        db.jdbc().update("DELETE FROM appointment_mail WHERE appointmentId=?", id);
    }

    void notifyChange(String id, Kind kind, Map<String,Object> before) {
        db.jdbc().update("""
            INSERT INTO appointment_mail (appointmentId,eventType,dueAt,previousDate,previousTime)
            VALUES (?,?,?, ?,?)
            """,id,kind.name(),Instant.now().toEpochMilli(),before.get("appointmentDate"),before.get("timeSlot"));
        events.publishEvent(new Job(id,kind));
    }
}
