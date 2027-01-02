package clinic;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static clinic.Api.*;

@Service
class Appointments {
    private final Database db;
    private final Schedule schedule;
    private final Billing billing;
    private final Sessions sessions;

    private final AppointmentMail mail;

    Appointments(Database db, Schedule schedule, Billing billing, Sessions sessions, AppointmentMail mail) {
        this.mail = mail;
        this.db = db;
        this.schedule = schedule;
        this.billing = billing;
        this.sessions = sessions;
    }
    static final String TIME = "([01][0-9]|2[0-3]):[0-5][0-9]";
    record Patient(@NotBlank @Size(min=2,max=100) String firstName, @NotBlank @Size(min=2,max=100) String lastName,
        @NotBlank @Email @Pattern(regexp=AuthController.EMAIL) @Size(max=254) String email,
        @NotBlank @Size(min=7,max=30) @Pattern(regexp="[+0-9 ()-]+") String phone,
        @NotNull LocalDate dateOfBirth, @NotNull @Pattern(regexp="Male|Female|Other") String gender,
        @Size(max=250) String insuranceProvider, @Size(max=150) String insurancePolicyNo,
        @Size(max=100) List<@NotNull @Size(max=250) String> allergies) {}
    record Booking(@NotBlank @Size(max=50) String dentistId, @NotBlank @Size(max=200) String serviceId,
        @NotNull LocalDate appointmentDate, @NotNull @Pattern(regexp=TIME) String timeSlot,
        Boolean isEmergency, @Size(max=500) String notes, @NotNull @Valid Patient patient) {}
    record Change(@NotNull @Pattern(regexp="Pending|Confirmed|Completed|Cancelled") String status,
                  @Size(max=500) String cancellationReason) {}
    record Move(@NotNull LocalDate newDate, @NotNull @Pattern(regexp=TIME) String newTimeSlot,
                @Size(max=50) String dentistId) {}
    record Result(Map<String,Object> patient, Map<String,Object> appointment, Map<String,Object> invoice,
                  String bookingToken) {}

    private static final String SELECT = """
        SELECT a.*, CONCAT(p.firstName,' ',p.lastName) AS patientName,
          p.email AS patientEmail,p.phone AS patientPhone,d.name AS dentistName
        FROM appointments a JOIN patients p ON a.patientId=p.id JOIN dentists d ON a.dentistId=d.id
        """;
    Map<String,Object> get(String key) {
        return db.one(SELECT + " WHERE a.id=? OR a.bookingReference=?", key,key);
    }
    List<Map<String,Object>> find(String patient, String dentist, LocalDate date, String status) {
        String sql = SELECT + " WHERE 1=1";
        List<Object> args = new ArrayList<>();
        if (patient != null) { sql += " AND a.patientId=?"; args.add(patient); }
        if (dentist != null) { sql += " AND a.dentistId=?"; args.add(dentist); }
        if (date != null) { sql += " AND a.appointmentDate=?"; args.add(date); }
        if (status != null) { sql += " AND LOWER(a.status)=LOWER(?)"; args.add(status); }
        return db.query(sql + " ORDER BY a.appointmentDate DESC, a.timeSlot DESC", args.toArray());
    }

    @Transactional
    public Result book(Booking b) {
        Patient p = b.patient;
        require(p.firstName.trim().length() >= 2 && p.lastName.trim().length() >= 2 &&
            p.phone.replaceAll("[^0-9]","").length() >= 7 && !p.dateOfBirth.isAfter(today())
            && p.dateOfBirth.getYear() > 0, "Invalid patient details");
        var service = db.lock("services", "(id=? OR slug=?) AND isActive=? AND archived=?", b.serviceId,b.serviceId,true,false);
        int duration = (int) service.get("durationMinutes");
        schedule.reserve(b.dentistId,b.appointmentDate,b.timeSlot,duration,null);
        String patient = id("pat"), visit = id("apt"), now = Instant.now().toString();
        // A public email address never establishes identity or grants access to an existing chart.
        db.jdbc().update("""
            INSERT INTO patients (id,firstName,lastName,email,phone,dateOfBirth,gender,insuranceProvider,
                insurancePolicyNo,allergies,createdAt) VALUES (?,?,?,?,?,?,?,?,?,?,?)
            """, patient,p.firstName.trim(),p.lastName.trim(),p.email,p.phone.trim(),p.dateOfBirth,p.gender,
            p.insuranceProvider,p.insurancePolicyNo,db.parameter(p.allergies == null ? List.of() : p.allergies),now);
        String name = (String) service.get("name");
        BigDecimal price = (BigDecimal) service.get("price");
        db.jdbc().update("""
            INSERT INTO appointments (id,bookingReference,patientId,dentistId,serviceId,serviceName,
                appointmentDate,timeSlot,durationMinutes,status,notes,isEmergency,price,createdAt,updatedAt)
            VALUES (?,?,?,?,?,?,?,?,?,'Confirmed',?,?,?,?,?)
            """, visit,reference("APT", b.appointmentDate),patient,b.dentistId,service.get("id"),name,
            b.appointmentDate,b.timeSlot,duration,b.notes,Boolean.TRUE.equals(b.isEmergency),price,now,now);
        mail.schedule(visit,b.appointmentDate,b.timeSlot);
        var invoice = billing.create(new Billing.Invoice(patient,visit,List.of(new Billing.Item(name,1,price)),
            null,null,null,b.appointmentDate));
        return new Result(db.one("SELECT * FROM patients WHERE id=?",patient),get(visit),invoice,sessions.issue(patient,visit));
    }

    private static boolean active(Object status) {
        return "Confirmed".equals(status) || "Pending".equals(status);
    }
    private Map<String,Object> editable(String key, boolean admin) {
        var row = db.lock("appointments","id=? OR bookingReference=?",key,key);
        if (!admin && !active(row.get("status"))) throw error(403, "Appointment is no longer active");
        return row;
    }
    @Transactional
    public Map<String,Object> change(String key, Change body, boolean admin) {
        if (!admin && !"Cancelled".equals(body.status)) throw error(403, "Access denied");
        var visit = editable(key, admin);
        String id = (String) visit.get("id");
        if (active(body.status) && !active(visit.get("status")))
            schedule.reserve((String) visit.get("dentistId"), (LocalDate) visit.get("appointmentDate"),
                (String) visit.get("timeSlot"), (int) visit.get("durationMinutes"), id);
        db.jdbc().update("UPDATE appointments SET status=?, cancellationReason=?, updatedAt=? WHERE id=?",
            body.status,"Cancelled".equals(body.status) ? body.cancellationReason : null,Instant.now().toString(),id);
        if (!body.status.equals(visit.get("status"))) {
            if (!active(body.status)) {
                mail.clear(id);
                if ("Cancelled".equals(body.status)) mail.notifyChange(id,AppointmentMail.Kind.CANCELLED,visit);
            } else if (!active(visit.get("status"))) {
                mail.clear(id);
                mail.schedule(id,(LocalDate)visit.get("appointmentDate"),(String)visit.get("timeSlot"));
            }
        }
        return get(id);
    }
    @Transactional
    public Map<String,Object> move(String key, Move body, boolean admin) {
        var visit = editable(key, admin);
        String id = (String) visit.get("id");
        String dentist = body.dentistId == null ? (String) visit.get("dentistId") : body.dentistId;
        schedule.reserve(dentist,body.newDate,body.newTimeSlot,(int) visit.get("durationMinutes"),id);
        db.jdbc().update("""
            UPDATE appointments SET appointmentDate=?, timeSlot=?, dentistId=?, status='Confirmed',
                cancellationReason=NULL, updatedAt=? WHERE id=?
            """,body.newDate,body.newTimeSlot,dentist,Instant.now().toString(),id);
        db.jdbc().update("UPDATE invoices SET dueDate=? WHERE appointmentId=? AND dueDate=? AND paymentStatus<>'Paid'",
            body.newDate,id,visit.get("appointmentDate"));
        if (!active(visit.get("status")) || !body.newDate.equals(visit.get("appointmentDate"))
                || !body.newTimeSlot.equals(visit.get("timeSlot")) || !dentist.equals(visit.get("dentistId"))) {
            mail.clear(id);
            mail.schedule(id,body.newDate,body.newTimeSlot);
            mail.notifyChange(id,AppointmentMail.Kind.RESCHEDULED,visit);
        }
        return get(id);
    }
}
