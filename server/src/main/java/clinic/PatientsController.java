package clinic;

import java.util.*;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;
import clinic.AccessControl.Allow;
import static clinic.AccessControl.Scope.PATIENT;
import static clinic.Api.*;

@RestController
@RequestMapping("/api")
class PatientsController {
    private final Database db;
    private final Billing billing;
    private final Appointments appointments;
    PatientsController(Database db, Billing billing, Appointments appointments) {
        this.db = db;
        this.billing = billing;
        this.appointments = appointments;
    }

    @GetMapping("/patients")
    Object patients() { return list(db.query("SELECT * FROM patients ORDER BY createdAt DESC")); }

    @GetMapping("/patients/{id}") @Allow(PATIENT)
    Object chart(@PathVariable String id, HttpServletRequest req) {
        var patient = db.one("SELECT * FROM patients WHERE id=?", id);
        patient.put("appointments", appointments.find(id,null,null,null));
        patient.put("invoices",billing.invoices(id,null));
        patient.put("records", AccessControl.admin(req) ? records(id) : List.of());
        return data(patient);
    }
    private List<Map<String,Object>> records(String id) {
        return db.query("SELECT * FROM dental_records WHERE patientId=? ORDER BY recordedDate DESC", id);
    }
    @GetMapping("/patients/{id}/records")
    Object history(@PathVariable String id) { return list(records(id)); }

    @GetMapping("/patients/{id}/invoices")
    Object invoices(@PathVariable String id) { return list(billing.invoices(id,null)); }

    @GetMapping("/stats")
    Object stats() {
        return data(db.one("""
            SELECT COUNT(*) AS totalAppointments,
              COUNT(CASE WHEN status='Confirmed' THEN 1 END) AS confirmedAppointments,
              COUNT(CASE WHEN status='Completed' THEN 1 END) AS completedAppointments,
              COUNT(CASE WHEN status='Pending' THEN 1 END) AS pendingAppointments,
              COUNT(CASE WHEN status='Cancelled' THEN 1 END) AS cancelledAppointments,
              COUNT(CASE WHEN appointmentDate=? THEN 1 END) AS todaysAppointmentsCount,
              (SELECT COUNT(*) FROM patients) AS totalPatients,
              (SELECT COUNT(*) FROM dentists) AS totalDentists,
              (SELECT COALESCE(SUM(paidAmount),0) FROM invoices) AS totalRevenue,
              (SELECT COALESCE(SUM(totalAmount-paidAmount),0) FROM invoices) AS outstandingBalance
            FROM appointments
            """, today()));
    }
}
