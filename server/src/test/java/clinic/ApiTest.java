package clinic;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.jdbc.Sql;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import java.util.UUID;
import java.time.*;
import java.time.temporal.TemporalAdjusters;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Sql("/fixtures.sql")
class ApiTest {
    static final String PASSWORD = UUID.randomUUID().toString();

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) {
        registry.add("clinic.admin.password", () -> PASSWORD);
        registry.add("clinic.admin.email", () -> "test-admin@example.com");
        for (String field : java.util.List.of("host", "user", "password", "from"))
            registry.add("clinic.smtp." + field, () -> "");
        registry.add("clinic.smtp.port", () -> "587");
        String url = System.getenv("TEST_DB_URL");
        boolean postgres = url != null && url.matches("jdbc:postgresql://127[.]0[.]0[.]1:[0-9]+/newsmiletest[0-9]*");
        if (postgres) registry.add("spring.flyway.locations", () -> "classpath:db/postgres");
        if (url != null && !postgres && !url.matches("jdbc:sqlserver://[^;]+;databaseName=NewSmileTest[0-9]*;.*"))
            throw new IllegalArgumentException("Use an empty NewSmileTest database only");
        registry.add("spring.datasource.url", () -> url == null
            ? "jdbc:h2:mem:clinic;MODE=MSSQLServer;DATABASE_TO_UPPER=false;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=10000" : url);
        registry.add("spring.datasource.username", () -> url == null ? "sa" : System.getenv("TEST_DB_USER"));
        registry.add("spring.datasource.password", () -> url == null ? "" : System.getenv("TEST_DB_PASSWORD"));
    }

    @Autowired Appointments appointments;
    @Autowired MailDispatcher mail;

    @Test void api(@LocalServerPort int port, @Autowired JdbcTemplate jdbc) throws Exception {
        if (ApiTest.class.getResource("/static/index.html") != null) {
            var smoke = new ProcessBuilder("node","../deploy/verify.mjs","http://127.0.0.1:" + port)
                .redirectErrorStream(true).start();
            try {
                assertTrue(smoke.waitFor(60, TimeUnit.SECONDS));
                System.out.println(new String(smoke.getInputStream().readAllBytes(), java.nio.charset.StandardCharsets.UTF_8));
                assertEquals(0, smoke.exitValue(), "Release check failed");
            } finally {
                if (smoke.isAlive()) smoke.destroyForcibly();
            }
        }
        var builder = new ProcessBuilder("node","--test","test/api.test.mjs").redirectErrorStream(true).redirectOutput(new java.io.File("target/http-tests.log"));
        builder.environment().put("TEST_ADMIN_PASSWORD", PASSWORD);
        builder.environment().put("TEST_PORT", Integer.toString(port));
        Process suite = builder.start();
        try {
            assertTrue(suite.waitFor(90,TimeUnit.SECONDS));
            System.out.println(java.nio.file.Files.readString(java.nio.file.Path.of("target/http-tests.log")));
            assertEquals(0, suite.exitValue(), "HTTP contract tests failed");
        } finally {
            if (suite.isAlive()) suite.destroyForcibly();
        }
        assertNotEquals(PASSWORD, jdbc.queryForObject("SELECT passwordHash FROM administrators", String.class));
        assertEquals(2, jdbc.queryForObject("SELECT COUNT(*) FROM payments", Integer.class));
        checkMail(jdbc);
    }

    private void checkMail(JdbcTemplate jdbc) {
        LocalDate day = Api.today().plusWeeks(4).with(TemporalAdjusters.next(DayOfWeek.SATURDAY));
        var patient = new Appointments.Patient("اختبار","رسائل","schedule@example.com","00000000000",
            LocalDate.of(1990,1,1),"Other",null,null,null);
        var booking = new Appointments.Booking("doc-1","srv-2",day,"16:00",false,null,patient);
        String id = (String)appointments.book(booking).appointment().get("id");
        var firstDue = day.atTime(16,0).atZone(Api.CAIRO).toInstant().minus(Duration.ofHours(24));
        assertEquals(firstDue.toEpochMilli(),scheduled(jdbc,id));
        appointments.move(id,new Appointments.Move(day.plusWeeks(1),"17:30",null),true);
        var due = day.plusWeeks(1).atTime(17,30).atZone(Api.CAIRO).toInstant().minus(Duration.ofHours(24));
        assertEquals(due.toEpochMilli(),scheduled(jdbc,id));
        tick(firstDue);
        tick(due.minusMillis(1));
        assertEquals(0,reminders(jdbc,id));
        CompletableFuture.allOf(CompletableFuture.runAsync(() -> tick(due)),
            CompletableFuture.runAsync(() -> tick(due))).join();
        tick(due.plusSeconds(30));
        assertEquals(1,reminders(jdbc,id));
        assertTrue(jdbc.queryForObject("SELECT previewHtml FROM email_log WHERE appointmentId=? AND eventType='REMINDER'",
            String.class,id).contains("17:30"));

        appointments.move(id,new Appointments.Move(day.plusWeeks(2),"16:00",null),true);
        assertNotNull(scheduled(jdbc,id));
        appointments.change(id,new Appointments.Change("Cancelled","خاص"),true);
        assertEquals(0,jdbc.queryForObject("SELECT COUNT(*) FROM appointment_mail WHERE appointmentId=?",Integer.class,id));
        tick(firstDue.plus(Duration.ofDays(14)));
        assertEquals(1,reminders(jdbc,id));
        assertFalse(jdbc.queryForObject("SELECT previewHtml FROM email_log WHERE appointmentId=? AND eventType='CANCELLED'",
            String.class,id).contains("خاص"));

        String completed = (String)appointments.book(booking).appointment().get("id");
        appointments.change(completed,new Appointments.Change("Completed",null),true);
        tick(firstDue);
        assertEquals(0,reminders(jdbc,completed));
        String expired = (String)appointments.book(booking).appointment().get("id");
        tick(firstDue.plus(Duration.ofHours(24)));
        assertEquals(0,reminders(jdbc,expired));
    }

    private void tick(Instant now) { mail.processDue(Clock.fixed(now,ZoneOffset.UTC)); }
    private Long scheduled(JdbcTemplate jdbc,String id) {
        return jdbc.queryForObject("SELECT dueAt FROM appointment_mail WHERE appointmentId=? AND eventType='REMINDER'",Long.class,id);
    }
    private int reminders(JdbcTemplate jdbc,String id) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM email_log WHERE appointmentId=? AND eventType='REMINDER'",Integer.class,id);
    }
}
