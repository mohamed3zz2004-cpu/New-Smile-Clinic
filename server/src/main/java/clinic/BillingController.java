package clinic;

import java.math.BigDecimal;
import java.util.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import static clinic.Api.*;

@RestController
@RequestMapping("/api/invoices")
class BillingController {
    private final Billing billing;
    BillingController(Billing billing) { this.billing = billing; }

    @GetMapping
    Object all(@RequestParam(required=false) String patientId) {
        var rows = billing.invoices(patientId, null);
        BigDecimal billed = BigDecimal.ZERO, paid = BigDecimal.ZERO;
        for (var row : rows) {
            billed = billed.add((BigDecimal) row.get("totalAmount"));
            paid = paid.add((BigDecimal) row.get("paidAmount"));
        }
        return Map.of("success",true,"count",rows.size(),"data",rows,"summary",
            Map.of("totalBilled",billed,"totalCollected",paid,"totalOutstanding",billed.subtract(paid)));
    }
    @GetMapping("/{id}")
    Object invoice(@PathVariable String id) { return data(billing.invoice(id)); }

    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    Object create(@Valid @RequestBody Billing.Invoice body) { return data(billing.create(body)); }

    @PatchMapping("/{id}/payment")
    Object payment(@PathVariable String id, @Valid @RequestBody Billing.Payment body) {
        return data(billing.pay(id, body));
    }
}
