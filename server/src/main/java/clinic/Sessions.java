package clinic;

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.Duration;
import java.util.*;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import jakarta.servlet.http.HttpServletRequest;

@Service
class Sessions {
    record Access(boolean admin, String patientId, String appointmentId) {}
    private final Database db;
    private final SecureRandom random = new SecureRandom();
    Sessions(Database db) { this.db = db; }

    private static String hash(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.US_ASCII)));
        } catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }
    static String requestHash(HttpServletRequest request) {
        String auth = request.getHeader("Authorization");
        return auth != null && auth.matches("(?i)Bearer [a-f0-9]{64}") ? hash(auth.substring(7)) : "";
    }
    Access find(HttpServletRequest request) {
        String key = requestHash(request);
        if (key.isEmpty()) return null;
        return db.jdbc().query("SELECT isAdmin,patientId,appointmentId FROM api_sessions WHERE tokenHash=? AND expiresAt>?",
            rs -> rs.next() ? new Access(rs.getBoolean(1), rs.getString(2), rs.getString(3)) : null,
            key, System.currentTimeMillis());
    }
    String issue(String patient, String appointment) {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = HexFormat.of().formatHex(bytes);
        db.jdbc().update("INSERT INTO api_sessions (tokenHash,isAdmin,patientId,appointmentId,expiresAt) VALUES (?,?,?,?,?)",
            hash(token), patient == null, patient, appointment, System.currentTimeMillis() + Duration.ofHours(8).toMillis());
        return token;
    }
    @Scheduled(fixedDelay = 60000)
    void expire() {
        db.jdbc().update("DELETE FROM api_sessions WHERE expiresAt<=?", System.currentTimeMillis());
    }
}
