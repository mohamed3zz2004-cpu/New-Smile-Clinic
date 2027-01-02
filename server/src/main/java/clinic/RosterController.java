package clinic;

import java.time.*;
import java.time.format.TextStyle;
import java.util.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import static clinic.Api.*;

@RestController
@RequestMapping("/api/dentists")
class RosterController {
    private final Database db;
    RosterController(Database db) { this.db = db; }

    record Hours(@NotNull @Pattern(regexp=Appointments.TIME) String start,
                 @NotNull @Pattern(regexp=Appointments.TIME) String end) {}

    record Duty(@NotBlank @Size(max=50) String id,
                @NotNull @Size(max=7) List<@NotBlank @Pattern(regexp="Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday") String> workingDays,
                @NotNull @Pattern(regexp=Appointments.TIME) String shiftStart,
                @NotNull @Pattern(regexp=Appointments.TIME) String shiftEnd,
                @Size(max=7) Map<String,@NotNull @Valid Hours> dailyHours) {}
    record Roster(@NotEmpty @Size(max=100) List<@NotNull @Valid Duty> dentists) {}
    private record Shift(String slots, String end) {}

    // Use the same shifts as the slot search, including short and irregular days.
    private List<Map<String,Object>> directory(String id) {
        String filter = id == null ? "" : " AND d.id=?";
        Object[] params = id == null ? new Object[]{true} : new Object[]{true,id};
        var rows = db.query("SELECT d.* FROM dentists d WHERE d.isActive=?" + filter + " ORDER BY d.id", params);
        Map<String, Map<String,Hours>> hours = new HashMap<>();
        for (var row : db.query("""
                SELECT s.dentistId,s.weekdayNumber,s.slotTimes,s.closingTime
                FROM shifts s JOIN dentists d ON d.id=s.dentistId WHERE d.isActive=?
                """ + filter, params)) {
            String day = DayOfWeek.of((int) row.get("weekdayNumber")).getDisplayName(TextStyle.FULL, Locale.ENGLISH);
            hours.computeIfAbsent((String) row.get("dentistId"), k -> new LinkedHashMap<>()).put(day,
                new Hours(((String) row.get("slotTimes")).substring(0,5), (String) row.get("closingTime")));
        }
        for (var dentist : rows) dentist.put("dailyHours", hours.getOrDefault(dentist.get("id"), Map.of()));
        return rows;
    }

    @GetMapping @AccessControl.Allow(AccessControl.Scope.PUBLIC)
    Object dentists() { return list(directory(null)); }

    @GetMapping("/{id}") @AccessControl.Allow(AccessControl.Scope.PUBLIC)
    Object dentist(@PathVariable String id) {
        return data(directory(id).stream().findFirst().orElseThrow(() -> error(404, "Dentist not found")));
    }

    @PutMapping("/roster")
    @Transactional
    public Object save(@Valid @RequestBody Roster body) {
        Set<String> ids = new HashSet<>();
        for (Duty duty : body.dentists.stream().sorted(Comparator.comparing(Duty::id)).toList()) {
            require(ids.add(duty.id.toLowerCase(Locale.ROOT)), "Duplicate dentist");
            update(duty);
        }
        return list(directory(null));
    }

    private Shift generate(Hours hours, int step) {
        LocalTime start = LocalTime.parse(hours.start), end = LocalTime.parse(hours.end);
        require(start.isBefore(end), "Invalid working hours");
        List<String> slots = new ArrayList<>();
        for (int minute = start.toSecondOfDay()/60; minute < end.toSecondOfDay()/60; minute += step)
            slots.add(LocalTime.ofSecondOfDay(minute * 60L).toString());
        return new Shift(String.join(",",slots), hours.end);
    }

    private void update(Duty duty) {
        var dentist = db.lock("dentists", "id=? AND isActive=?", duty.id,true);
        require(duty.shiftStart.compareTo(duty.shiftEnd) < 0, "Invalid working hours");
        if (duty.dailyHours != null)
            require(duty.dailyHours.keySet().equals(new HashSet<>(duty.workingDays)), "Hours must match working days");
        Map<Integer,Shift> previous = new HashMap<>();
        for (var row : db.query("SELECT * FROM shifts WHERE dentistId=?", duty.id))
            previous.put((int) row.get("weekdayNumber"), new Shift((String) row.get("slotTimes"),(String) row.get("closingTime")));

        var standard = new Hours(duty.shiftStart, duty.shiftEnd);
        boolean daysOnly = duty.dailyHours == null && duty.shiftStart.equals(dentist.get("shiftStart"))
            && duty.shiftEnd.equals(dentist.get("shiftEnd"));
        Map<Integer,Shift> shifts = new HashMap<>();
        List<String> arabicDays = new ArrayList<>();
        for (String day : duty.workingDays) {
            DayOfWeek weekday = DayOfWeek.valueOf(day.toUpperCase(Locale.ROOT));
            Hours hours = duty.dailyHours == null ? standard : duty.dailyHours.get(day);
            var old = previous.get(weekday.getValue());
            boolean unchanged = old != null && (daysOnly ||
                (old.slots.startsWith(hours.start) && old.end.equals(hours.end)));
            var shift = unchanged ? old : generate(hours, (int) dentist.get("slotDurationMinutes"));
            require(shifts.put(weekday.getValue(), shift) == null, "Duplicate weekday");
            arabicDays.add(weekday.getDisplayName(TextStyle.FULL, Locale.forLanguageTag("ar-EG")));
        }
        var upcoming = db.query("""
            SELECT appointmentDate,timeSlot,durationMinutes FROM appointments
            WHERE dentistId=? AND status IN ('Confirmed','Pending') AND appointmentDate>=?
            """,duty.id,today());
        for (var row : upcoming) {
            LocalDate date = (LocalDate) row.get("appointmentDate");
            String time = (String) row.get("timeSlot");
            var visit = date.atTime(LocalTime.parse(time));
            if (visit.isBefore(LocalDateTime.now(CAIRO))) continue;
            Shift shift = shifts.get(date.getDayOfWeek().getValue());
            if (shift == null || !Arrays.asList(shift.slots.split(",")).contains(time) ||
                    visit.plusMinutes((int) row.get("durationMinutes")).isAfter(date.atTime(LocalTime.parse(shift.end))))
                throw error(409, "Reschedule affected appointments before changing working hours");
        }
        db.jdbc().update("DELETE FROM shifts WHERE dentistId=?",duty.id);
        shifts.forEach((day,shift) -> db.jdbc().update(
            "INSERT INTO shifts (dentistId,weekdayNumber,closingTime,slotTimes) VALUES (?,?,?,?)",
            dentist.get("id"),day,shift.end,shift.slots));
        db.jdbc().update("UPDATE dentists SET workingDays=?, workingDaysAr=?, shiftStart=?, shiftEnd=? WHERE id=?",
            db.parameter(duty.workingDays), db.parameter(arabicDays), duty.shiftStart,duty.shiftEnd,duty.id);
    }
}
