package clinic;

import java.time.*;
import java.util.*;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
class Api {
    static final ZoneId CAIRO = ZoneId.of("Africa/Cairo");
    static LocalDate today() { return LocalDate.now(CAIRO); }
    static String id(String prefix) { return prefix + "-" + UUID.randomUUID(); }
    static String reference(String prefix, LocalDate date) {
        return prefix + "-" + date.getYear() + "-" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);
    }
    static Map<String,Object> data(Object value) {
        return Map.of("success", true, "data", value);
    }
    static Map<String,Object> list(List<?> values) {
        return Map.of("success", true, "count", values.size(), "data", values);
    }
    static class Failure extends RuntimeException {
        final int status;
        Failure(int status, String message) { super(message); this.status = status; }
    }
    static Failure error(int status, String message) { return new Failure(status, message); }
    static void require(boolean valid, String message) {
        if (!valid) throw error(400, message);
    }
    @ExceptionHandler(Failure.class)
    ResponseEntity<?> failure(Failure e) {
        return ResponseEntity.status(e.status).body(Map.of("success", false, "message", e.getMessage()));
    }
    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentNotValidException.class,
        MissingServletRequestParameterException.class, MethodArgumentTypeMismatchException.class})
    ResponseEntity<?> invalid() {
        return failure(error(400, "بيانات غير صحيحة / Invalid request"));
    }
    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<?> conflict() {
        return failure(error(409, "Data conflict"));
    }
}
