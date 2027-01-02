package clinic;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import clinic.AccessControl.Allow;
import static clinic.AccessControl.Scope.*;
import static clinic.AccessControl.admin;
import static clinic.Api.*;

@RestController
@RequestMapping("/api")
class AppointmentController {
    private final Appointments appointments;
    private final Schedule schedule;
    private final Notifications notifications;
    AppointmentController(Appointments appointments, Schedule schedule, Notifications notifications) {
        this.appointments = appointments;
        this.schedule = schedule;
        this.notifications = notifications;
    }

    @GetMapping("/appointments")
    Object all(@RequestParam(required=false) String patientId, @RequestParam(required=false) String dentistId,
               @RequestParam(required=false) LocalDate date, @RequestParam(required=false) String status) {
        return list(appointments.find(patientId,dentistId,date,status));
    }
    @GetMapping("/appointments/{id}") @Allow(BOOKING)
    Object get(@PathVariable String id) { return data(appointments.get(id)); }

    @GetMapping("/appointments/available-slots") @Allow(PUBLIC)
    Object slots(@RequestParam String dentistId, @RequestParam LocalDate date,
                 @RequestParam(defaultValue="30") int duration) {
        var rows = schedule.available(dentistId, date, duration, null);
        long free = rows.stream().filter(Schedule.Slot::isAvailable).count();
        return Map.of("success",true,"dentistId",dentistId,"date",date,"data",rows,
            "totalSlots",rows.size(),"availableSlotsCount",free,"count",rows.size(),"availableCount",free);
    }

    @GetMapping("/dentists/{id}/slots") @Allow(PUBLIC)
    Object byDentist(@PathVariable String id, @RequestParam LocalDate date,
                     @RequestParam(defaultValue="30") int duration) {
        return slots(id, date, duration);
    }

    @PostMapping("/appointments") @ResponseStatus(HttpStatus.CREATED) @Allow(value=PUBLIC,perMinute=15)
    Object create(@Valid @RequestBody Appointments.Booking body) {
        var result = appointments.book(body);
        // Send after commit. A mail failure must not prompt a retry of a successful booking.
        String emailStatus = notifications.confirm(result.appointment()).status();
        return data(Map.of("patient",result.patient(), "appointment",result.appointment(), "invoice",result.invoice(),
            "emailStatus",emailStatus, "bookingToken",result.bookingToken()));
    }
    @PatchMapping("/appointments/{id}/status") @Allow(BOOKING)
    Object change(@PathVariable String id, @Valid @RequestBody Appointments.Change body, HttpServletRequest req) {
        return data(appointments.change(id,body,admin(req)));
    }
    @PatchMapping("/appointments/{id}/reschedule") @Allow(BOOKING)
    Object move(@PathVariable String id, @Valid @RequestBody Appointments.Move body, HttpServletRequest req) {
        return data(appointments.move(id,body,admin(req)));
    }
}
