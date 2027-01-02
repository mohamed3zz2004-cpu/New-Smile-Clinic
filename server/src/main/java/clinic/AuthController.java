package clinic;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.Pbkdf2PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import clinic.AccessControl.Allow;
import static clinic.AccessControl.Scope.PUBLIC;
import static clinic.Api.*;

@RestController
@RequestMapping("/api/auth")
class AuthController {
    private final Database db;
    private final Sessions sessions;
    private final Pbkdf2PasswordEncoder encoder =
        new Pbkdf2PasswordEncoder("", 16, 600000, Pbkdf2PasswordEncoder.SecretKeyFactoryAlgorithm.PBKDF2WithHmacSHA256);

    AuthController(Database db, Sessions sessions) {
        this.db = db;
        this.sessions = sessions;
    }

    static final String EMAIL = "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$";
    @Bean
    ApplicationRunner bootstrap(@Value("${clinic.admin.email}") String email,
                                @Value("${clinic.admin.password}") String password) {
        return args -> {
            if (email.isBlank() && password.isBlank()) return;
            if (!db.query("SELECT id FROM administrators").isEmpty()) return;
            if (!email.trim().matches(EMAIL) || email.trim().length() > 254 || password.isBlank()
                || password.length() < 12 || password.length() > 256)
                throw new IllegalArgumentException("Set a valid ADMIN_EMAIL and a 12–256 character ADMIN_PASSWORD");
            db.jdbc().update("INSERT INTO administrators (id,email,passwordHash) VALUES (1,?,?)",
                email.trim(), encoder.encode(password));
        };
    }
    record Login(@NotBlank @Email @Size(max=254) String email, @NotBlank @Size(max=256) String password) {}
    record Change(@NotBlank @Size(max=256) String currentPassword,
                  @Email @Pattern(regexp=EMAIL) @Size(max=254) String newEmail,
                  @Size(min=12,max=256) String newPassword) {}

    @PostMapping("/login") @Allow(value=PUBLIC, perMinute=10)
    @Transactional
    public Object login(@Valid @RequestBody Login body) {
        if (db.query("SELECT id FROM administrators").isEmpty()) throw error(401, "Invalid credentials");
        var account = db.lock("administrators", "id=1");
        String email = (String) account.get("email");
        if (!encoder.matches(body.password, (String) account.get("passwordHash")) || !email.equalsIgnoreCase(body.email))
            throw error(401, "بيانات الدخول غير صحيحة / Invalid credentials");
        return Map.of("success", true, "token", sessions.issue(null, null),
            "user", Map.of("email", email, "role", "Doctor", "name", "د. تامر الليثي / الإدارة"));
    }

    @PostMapping("/logout") @Allow(PUBLIC) @ResponseStatus(HttpStatus.NO_CONTENT)
    void logout(HttpServletRequest req) {
        db.jdbc().update("DELETE FROM api_sessions WHERE tokenHash=?", Sessions.requestHash(req));
    }
    @GetMapping("/credentials")
    Object credentials() {
        return Map.of("success", true, "email", db.one("SELECT email FROM administrators WHERE id=1").get("email"));
    }
    @PutMapping("/credentials") @Allow(perMinute=10)
    @Transactional
    public Object change(@Valid @RequestBody Change body, HttpServletRequest req) {
        require(body.newEmail != null || body.newPassword != null, "No changes supplied");
        require(body.newPassword == null || !body.newPassword.isBlank(), "Invalid password");
        var account = db.lock("administrators", "id=1");
        String hash = (String) account.get("passwordHash");
        if (!encoder.matches(body.currentPassword, hash)) throw error(403, "Incorrect current password");
        String email = body.newEmail == null ? (String) account.get("email") : body.newEmail;
        if (body.newPassword != null) hash = encoder.encode(body.newPassword);
        db.jdbc().update("UPDATE administrators SET email=?, passwordHash=? WHERE id=1", email, hash);
        db.jdbc().update("DELETE FROM api_sessions WHERE isAdmin=? AND tokenHash<>?", true, Sessions.requestHash(req));
        return Map.of("success", true, "email", email, "message", "Credentials updated");
    }
}
