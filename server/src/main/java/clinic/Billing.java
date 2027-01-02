package clinic;

import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static java.math.BigDecimal.ZERO;
import static clinic.Api.*;

@Service
class Billing {
    private final Database db;
    Billing(Database db) { this.db = db; }

    record Item(@NotBlank @Size(max=500) String description, @Min(1) @Max(100000) int quantity,
                @NotNull @PositiveOrZero @Digits(integer=14,fraction=2) BigDecimal unitPrice) {
        BigDecimal total() { return unitPrice.multiply(BigDecimal.valueOf(quantity)); }
    }
    record Invoice(@NotBlank @Size(max=50) String patientId, @Size(max=50) String appointmentId,
        @NotEmpty @Size(max=100) List<@NotNull @Valid Item> items,
        @PositiveOrZero @Digits(integer=14,fraction=2) BigDecimal taxAmount,
        @PositiveOrZero @Digits(integer=14,fraction=2) BigDecimal discountAmount,
        @PositiveOrZero @Digits(integer=14,fraction=2) BigDecimal insuranceCoverage,
        @NotNull LocalDate dueDate) {}
    record Payment(@NotNull @Positive @Digits(integer=14,fraction=2) BigDecimal paidAmount,
                   @NotBlank @Size(max=100) String paymentMethod) {}

    List<Map<String,Object>> invoices(String patientId, String id) {
        String filter = id != null ? " WHERE (i.id=? OR i.invoiceNumber=?)" : patientId != null ? " WHERE i.patientId=?" : "";
        Object[] args = id != null ? new Object[]{id,id} : patientId != null ? new Object[]{patientId} : new Object[0];
        var rows = db.query("""
            SELECT i.*, CONCAT(p.firstName,' ',p.lastName) AS patientName
            FROM invoices i JOIN patients p ON p.id=i.patientId
            """ + filter + " ORDER BY i.issuedDate DESC, i.invoiceNumber DESC", args);
        Map<Object,List<Map<String,Object>>> lines = new HashMap<>();
        var items = db.query("""
            SELECT l.id,l.invoiceId,l.description,l.quantity,l.unitPrice,l.total
            FROM invoice_items l JOIN invoices i ON i.id=l.invoiceId
            """ + filter + " ORDER BY l.invoiceId,l.lineNumber", args);
        for (var item : items)
            lines.computeIfAbsent(item.remove("invoiceId"), k -> new ArrayList<>()).add(item);
        for (var row : rows) row.put("items", lines.getOrDefault(row.get("id"), List.of()));
        return rows;
    }
    Map<String,Object> invoice(String id) {
        return invoices(null, id).stream().findFirst().orElseThrow(() -> error(404, "Invoice not found"));
    }
    @Transactional
    public Map<String,Object> create(Invoice input) {
        String patient = (String) db.one("SELECT id FROM patients WHERE id=?", input.patientId).get("id");
        String appointment = null;
        if (input.appointmentId != null) {
            var matches = db.query("SELECT id FROM appointments WHERE patientId=? AND (id=? OR bookingReference=?)",
                patient, input.appointmentId, input.appointmentId);
            require(!matches.isEmpty(), "Appointment does not belong to this patient");
            appointment = (String) matches.getFirst().get("id");
        }
        BigDecimal subtotal = input.items.stream().map(Item::total).reduce(ZERO, BigDecimal::add);
        BigDecimal tax = Objects.requireNonNullElse(input.taxAmount, ZERO);
        BigDecimal discount = Objects.requireNonNullElse(input.discountAmount, ZERO);
        BigDecimal insurance = Objects.requireNonNullElse(input.insuranceCoverage, ZERO);
        BigDecimal total = subtotal.add(tax).subtract(discount).subtract(insurance);
        require(total.signum() >= 0 && subtotal.toBigInteger().toString().length() <= 14 &&
            total.toBigInteger().toString().length() <= 14, "Invalid invoice amount");
        String invoiceId = id("inv");
        boolean settled = total.signum() == 0;
        db.jdbc().update("""
            INSERT INTO invoices (id,invoiceNumber,patientId,appointmentId,subtotal,taxAmount,discountAmount,
              insuranceCoverage,totalAmount,paidAmount,paymentStatus,dueDate,issuedDate,paidDate)
            VALUES (?,?,?,?,?,?,?,?,?,0,?,?,?,?)
            """, invoiceId,reference("INV",today()),patient,appointment,subtotal,tax,discount,insurance,total,
            settled ? "Paid" : "Unpaid", input.dueDate,today(), settled ? today() : null);
        int line = 0;
        for (Item item : input.items)
            db.jdbc().update("""
                INSERT INTO invoice_items (id,invoiceId,lineNumber,description,quantity,unitPrice,total)
                VALUES (?,?,?,?,?,?,?)
                """, id("item"),invoiceId,line++,item.description,item.quantity,item.unitPrice,item.total());
        return invoice(invoiceId);
    }
    @Transactional
    public Map<String,Object> pay(String key, Payment input) {
        var row = db.lock("invoices", "(id=? OR invoiceNumber=?)", key,key);
        BigDecimal paid = ((BigDecimal) row.get("paidAmount")).add(input.paidAmount);
        int comparison = paid.compareTo((BigDecimal) row.get("totalAmount"));
        require(comparison <= 0, "Payment exceeds balance");
        String invoiceId = (String) row.get("id");
        db.jdbc().update("UPDATE invoices SET paidAmount=?, paymentStatus=?, paymentMethod=?, paidDate=? WHERE id=?",
            paid, comparison == 0 ? "Paid" : "Partial", input.paymentMethod, comparison == 0 ? today() : null, invoiceId);
        db.jdbc().update("INSERT INTO payments (id,invoiceId,amount,paymentMethod,recordedAt) VALUES (?,?,?,?,?)",
            id("pay"), invoiceId,input.paidAmount,input.paymentMethod,Instant.now().toString());
        return invoice(invoiceId);
    }
}
