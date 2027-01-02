package clinic;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import org.springframework.stereotype.Service;
import static clinic.Api.*;

@Service
class Schedule {
    record Slot(String time, String formattedTime, String period, boolean isAvailable, String reason) {}
    private static final DateTimeFormatter DISPLAY = DateTimeFormatter.ofPattern("h:mm a", Locale.US);
    private final Database db;
    Schedule(Database db) { this.db = db; }

    List<Slot> available(String dentist, LocalDate date, int duration, String excludeId) {
        require(!dentist.isBlank() && duration > 0 && duration <= 1440, "Invalid slot criteria");
        var shifts = db.query("""
            SELECT s.slotTimes,s.closingTime FROM shifts s JOIN dentists d ON d.id=s.dentistId
            WHERE s.dentistId=? AND s.weekdayNumber=? AND d.isActive=?
            """, dentist, date.getDayOfWeek().getValue(),true);
        if (shifts.isEmpty()) return List.of();
        var shift = shifts.getFirst();
        var visits = db.query("""
            SELECT id,timeSlot,durationMinutes FROM appointments
            WHERE dentistId=? AND appointmentDate=? AND status IN ('Confirmed','Pending')
            """, dentist, date);
        LocalDateTime now = LocalDateTime.now(CAIRO);
        LocalDateTime close = date.atTime(LocalTime.parse((String) shift.get("closingTime")));
        List<Slot> slots = new ArrayList<>();
        for (String time : ((String) shift.get("slotTimes")).split(",")) {
            var start = date.atTime(LocalTime.parse(time));
            var end = start.plusMinutes(duration);
            boolean outside = !start.isAfter(now) || end.isAfter(close);
            boolean booked = visits.stream().anyMatch(visit -> {
                if (visit.get("id").equals(excludeId)) return false;
                var other = date.atTime(LocalTime.parse((String) visit.get("timeSlot")));
                return other.isBefore(end) && start.isBefore(other.plusMinutes((int) visit.get("durationMinutes")));
            });
            String reason = outside ? "خارج أوقات الحجز (Unavailable)" : booked ? "محجوز بالفعل (Booked)" : null;
            String period = start.getHour() < 12 ? "Morning" : start.getHour() < 17 ? "Afternoon" : "Evening";
            slots.add(new Slot(time, start.format(DISPLAY), period, reason == null, reason));
        }
        return slots;
    }

    // All writes that can occupy a slot serialize on the target dentist before reading overlaps.
    void reserve(String dentist, LocalDate date, String time, int duration, String excludeId) {
        db.lock("dentists", "id=? AND isActive=?", dentist,true);
        if (available(dentist, date, duration, excludeId).stream().noneMatch(s -> s.time.equals(time) && s.isAvailable))
            throw error(409, "الموعد غير متاح / Time slot unavailable");
    }
}
