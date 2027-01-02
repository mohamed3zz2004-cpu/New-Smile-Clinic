package clinic;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import clinic.AccessControl.Allow;
import static clinic.AccessControl.Scope.PUBLIC;
import static clinic.AccessControl.admin;
import static clinic.Api.*;

@RestController
@RequestMapping("/api")
class CatalogController {
    private final Database db;
    CatalogController(Database db) { this.db = db; }

    @GetMapping("/health") @Allow(PUBLIC)
    Object health() {
        db.jdbc().queryForObject("SELECT 1", Integer.class);
        return Map.of("status","online", "timestamp",Instant.now(), "service","New Smile Dental Core API Engine", "version","2.0.0");
    }

    @GetMapping("/services") @Allow(PUBLIC)
    Object services(@RequestParam(defaultValue="false") boolean includeInactive, HttpServletRequest req) {
        var rows = includeInactive && admin(req)
            ? db.query("SELECT * FROM services WHERE archived=? ORDER BY id", false)
            : db.query("SELECT * FROM services WHERE archived=? AND isActive=? ORDER BY id", false,true);
        rows.forEach(row -> row.remove("archived"));
        return list(rows);
    }
    @GetMapping("/services/{id}") @Allow(PUBLIC)
    Object service(@PathVariable String id, HttpServletRequest req) {
        String sql = "SELECT * FROM services WHERE (id=? OR slug=?) AND archived=?";
        var row = admin(req) ? db.one(sql,id,id,false) : db.one(sql+" AND isActive=?",id,id,false,true);
        row.remove("archived");
        return data(row);
    }

    record Input(@Size(max=150) String name, @Size(max=150) String nameAr,
        @Pattern(regexp="Preventative|Cosmetic|Restorative|Orthodontics|Surgical|Pediatric|General") String category,
        @Size(max=150) String categoryAr,
        @PositiveOrZero @Digits(integer=14,fraction=2) BigDecimal price,
        @Min(1) @Max(480) Integer durationMinutes, @PositiveOrZero Integer recoveryDays,
        @Size(max=5000) String description, @Size(max=5000) String descriptionAr,
        @Size(max=10000) String fullDescription, @Size(max=10000) String fullDescriptionAr,
        @Size(max=2048) @Pattern(regexp="https?://[^\\s/]+(?:/\\S*)?") String imageUrl,
        @Size(max=50) List<@NotNull @Size(max=500) String> benefits,
        @Size(max=50) List<@NotNull @Size(max=500) String> benefitsAr,
        @Size(max=50) List<@NotNull @Size(max=500) String> suitableFor,
        @Size(max=50) List<@NotNull @Size(max=500) String> suitableForAr,
        Boolean isActive) {}

    private Map<String,Object> fields(Input input) {
        var fields = new LinkedHashMap<String,Object>();
        // Only components declared in Input may become columns for a partial update.
        for (var field : Input.class.getRecordComponents()) {
            try {
                Object value = field.getAccessor().invoke(input);
                if (value instanceof String s) value = s.trim();
                if (value != null) fields.put(field.getName(), value);
            } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
        }
        require(!fields.isEmpty() && !"".equals(fields.get("name")) && !"".equals(fields.get("nameAr")), "Invalid service");
        return fields;
    }

    @PostMapping("/services") @ResponseStatus(HttpStatus.CREATED)
    Object create(@Valid @RequestBody Input input) {
        var row = fields(input);
        require(row.keySet().containsAll(List.of("name","nameAr","price","durationMinutes")), "Missing service fields");
        row.put("id", id("srv"));
        String slug = input.name.trim().toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        if (slug.isBlank() || slug.startsWith("srv-")) slug = "service-" + UUID.randomUUID();
        row.put("slug", slug);
        row.putIfAbsent("category", "General");
        row.putIfAbsent("categoryAr", "عام");
        row.putIfAbsent("recoveryDays", 0);
        row.putIfAbsent("isActive", true);
        row.putIfAbsent("imageUrl", "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=600&q=80");
        for (String suffix : List.of("", "Ar")) {
            row.putIfAbsent("description"+suffix, "");
            row.putIfAbsent("fullDescription"+suffix, row.get("description"+suffix));
            row.putIfAbsent("benefits"+suffix, List.of());
            row.putIfAbsent("suitableFor"+suffix, List.of());
        }
        db.insert("services", row);
        return data(row);
    }
    @PutMapping("/services/{id}") @Transactional
    public Object update(@PathVariable String id, @Valid @RequestBody Input input, HttpServletRequest req) {
        var fields = fields(input);
        String assignments = String.join(",", fields.keySet().stream().map(k -> k+"=?").toList());
        var args = new ArrayList<>(fields.values().stream().map(db::parameter).toList());
        args.add(id);
        args.add(id);
        args.add(false);
        if (db.jdbc().update("UPDATE services SET "+assignments+" WHERE (id=? OR slug=?) AND archived=?", args.toArray()) == 0)
            throw error(404, "Service not found");
        return service(id, req);
    }
    @DeleteMapping("/services/{id}")
    Object delete(@PathVariable String id) {
        if (db.jdbc().update("UPDATE services SET archived=?, isActive=?, slug=id WHERE (id=? OR slug=?) AND archived=?", true,false,id,id,false) == 0)
            throw error(404, "Service not found");
        return Map.of("success", true, "message", "Service deleted successfully");
    }
}
