package clinic;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import java.sql.*;
import java.util.*;
import static clinic.Api.error;

/** SQL column labels match the React DTOs. Only list-valued attributes use JSON. */
@Repository
class Database {
    private static final Set<String> JSON = Set.of("workingDays", "workingDaysAr", "allergies",
        "benefits", "benefitsAr", "suitableFor", "suitableForAr", "prescriptions");
    // PostgreSQL folds unquoted identifiers to lower case. Keep the same API on both engines.
    private static final Map<String,String> LABELS = java.util.stream.Stream.of(
        "appointmentDate", "appointmentId", "avatarUrl", "benefitsAr", "bioAr", "bloodGroup",
        "bookingReference", "cancellationReason", "cancelledAppointments", "categoryAr", "clinicalNotes", "closingTime",
        "completedAppointments", "confirmedAppointments", "createdAt", "dateOfBirth", "dentistId", "dentistName",
        "descriptionAr", "discountAmount", "dueAt", "dueDate", "durationMinutes", "eventType",
        "experienceYears", "expiresAt", "firstName", "fullDescription", "fullDescriptionAr", "imageUrl",
        "insuranceCoverage", "insurancePolicyNo", "insuranceProvider", "invoiceId", "invoiceNumber", "isActive",
        "isAdmin", "isEmergency", "issuedDate", "lastName", "lineNumber", "medicalNotes",
        "nameAr", "outstandingBalance", "paidAmount", "paidDate", "passwordHash", "patientEmail",
        "patientId", "patientName", "patientPhone", "paymentMethod", "paymentStatus", "pendingAppointments",
        "previewHtml", "previousDate", "previousTime", "qualificationAr", "recipientEmail", "recipientName",
        "recordedAt", "recordedDate", "recoveryDays", "reviewsCount", "sentAt", "serviceId",
        "serviceName", "shiftEnd", "shiftStart", "slotDurationMinutes", "slotTimes", "specialtyAr",
        "suitableFor", "suitableForAr", "taxAmount", "timeSlot", "titleAr", "todaysAppointmentsCount",
        "tokenHash", "toothNumber", "totalAmount", "totalAppointments", "totalDentists", "totalPatients",
        "totalRevenue", "treatmentPerformed", "unitPrice", "updatedAt", "weekdayNumber", "workingDays",
        "workingDaysAr", "xrayNote"
    ).collect(java.util.stream.Collectors.toUnmodifiableMap(name -> name.toLowerCase(Locale.ROOT), name -> name));

    private final JdbcTemplate jdbc;
    JdbcTemplate jdbc() { return jdbc; }
    private final ObjectMapper mapper;
    private final boolean sqlServer;

    Database(JdbcTemplate jdbc, ObjectMapper mapper) throws SQLException {
        this.jdbc = jdbc;
        this.mapper = mapper;
        try (Connection c = Objects.requireNonNull(jdbc.getDataSource()).getConnection()) {
            sqlServer = c.getMetaData().getDatabaseProductName().contains("SQL Server");
        }
    }

    List<Map<String,Object>> query(String sql, Object... args) {
        return jdbc.query(sql, (rs, row) -> {
            Map<String,Object> result = new LinkedHashMap<>();
            ResultSetMetaData meta = rs.getMetaData();
            for (int i = 1; i <= meta.getColumnCount(); i++) {
                String label = meta.getColumnLabel(i);
                String key = LABELS.getOrDefault(label, label);
                Object value = rs.getObject(i);
                if (value instanceof java.sql.Date date) value = date.toLocalDate();
                if (value != null && JSON.contains(key)) {
                    try { value = mapper.readValue(rs.getString(i), List.class); }
                    catch (JsonProcessingException e) { throw new SQLException("Invalid stored list", e); }
                }
                if (value != null) result.put(key, value);
            }
            return result;
        }, args);
    }

    Map<String,Object> one(String sql, Object... args) {
        return query(sql, args).stream().findFirst().orElseThrow(() -> error(404, "Record not found"));
    }

    // Use only static, server-defined table and column names. All values are bound.
    void insert(String table, Map<String,?> fields) {
        String params = String.join(",", Collections.nCopies(fields.size(), "?"));
        jdbc.update("INSERT INTO " + table + " (" + String.join(",", fields.keySet()) + ") VALUES (" + params + ")",
            fields.values().stream().map(this::parameter).toArray());
    }

    Object parameter(Object value) {
        if (value instanceof List<?>) {
            try { return mapper.writeValueAsString(value); }
            catch (JsonProcessingException e) { throw new IllegalStateException(e); }
        }
        return value;
    }

    // Hold update locks to transaction end, including across separate app instances.
    Map<String,Object> lock(String table, String condition, Object... args) {
        String sql = "SELECT * FROM " + table + (sqlServer ? " WITH (UPDLOCK, HOLDLOCK)" : "")
            + " WHERE " + condition + (sqlServer ? "" : " FOR UPDATE");
        return one(sql, args);
    }
}
