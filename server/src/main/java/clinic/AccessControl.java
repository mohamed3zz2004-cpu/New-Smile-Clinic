package clinic;

import java.lang.annotation.*;
import java.util.*;
import jakarta.servlet.http.*;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.*;
import org.springframework.web.servlet.config.annotation.*;
import static clinic.Api.error;
import static clinic.AccessControl.Scope.*;

@Component
class AccessControl implements HandlerInterceptor, WebMvcConfigurer {
    enum Scope { PUBLIC, PATIENT, BOOKING, ADMIN }
    @Target(ElementType.METHOD)
    @Retention(RetentionPolicy.RUNTIME)
    @interface Allow {
        Scope value() default Scope.ADMIN;
        int perMinute() default 0;
    }

    private final Sessions sessions;
    private final Map<String,Window> attempts = new HashMap<>();
    private record Window(int count, long until) {}
    AccessControl(Sessions sessions) { this.sessions = sessions; }

    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(this).addPathPatterns("/api/**");
    }
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**").allowedOrigins("http://localhost:3000", "http://localhost:5173",
            "http://127.0.0.1:3000", "http://127.0.0.1:5173")
            .allowedMethods("GET","POST","PUT","PATCH","DELETE","OPTIONS");
    }
    static boolean admin(HttpServletRequest req) { return Boolean.TRUE.equals(req.getAttribute("admin")); }

    @Override
    public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler) {
        res.setHeader("Cache-Control", "no-store");
        if (!(handler instanceof HandlerMethod method)) return true;
        Allow rule = method.getMethodAnnotation(Allow.class);
        Scope scope = rule == null ? ADMIN : rule.value();
        Sessions.Access user = sessions.find(req);
        if (user != null) req.setAttribute("admin", user.admin());
        if (scope != PUBLIC && !admin(req)) {
            if (user == null) throw error(401, "يرجى تسجيل الدخول مجدداً / Sign in again");
            Map<?,?> vars = (Map<?,?>) req.getAttribute(HandlerMapping.URI_TEMPLATE_VARIABLES_ATTRIBUTE);
            Object id = vars.get("id");
            if (scope == ADMIN || !(scope == BOOKING ? user.appointmentId() : user.patientId()).equals(id))
                throw error(403, "Access denied");
        }
        if (rule != null && rule.perMinute() > 0)
            limit(method.getMethod().getName() + ":" + req.getRemoteAddr(), rule.perMinute());
        return true;
    }
    private synchronized void limit(String key, int limit) {
        long now = System.currentTimeMillis();
        Window w = attempts.get(key);
        if (w == null || w.until <= now) w = new Window(0, now + 60000);
        if (w.count >= limit) throw error(429, "Please try again in a minute");
        attempts.put(key, new Window(w.count + 1, w.until));
    }
    @Scheduled(fixedDelay = 60000)
    synchronized void cleanup() {
        attempts.values().removeIf(w -> w.until <= System.currentTimeMillis());
    }
}
