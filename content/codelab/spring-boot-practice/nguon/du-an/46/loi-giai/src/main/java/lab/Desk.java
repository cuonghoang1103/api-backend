package lab;

import java.util.*;
import java.time.*;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Service;
import org.springframework.context.annotation.Scope;
import org.springframework.beans.factory.annotation.*;
import org.springframework.boot.autoconfigure.condition.*;
import org.springframework.boot.context.properties.*;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

@Configuration
@EnableConfigurationProperties(Limits.class)
class LoanConfig {
    @Bean Clock clock() { return Clock.systemUTC(); }
    @Bean Counter counter(Clock clock, Limits limits) {
        return new Counter(clock, limits);
    }
}

@ConfigurationProperties("desk")
record Limits(int days) {}

record Counter(Clock clock, Limits limits) {
    LocalDate due(int days) {
        if (days < 1 || days > limits.days()) throw new IllegalArgumentException("days");
        return LocalDate.now(clock).plusDays(days);
    }
}

record Form(String device, int days) {}
record Ticket(int id, String device, int days) {}

@RestController
@RequestMapping("/loans")
class Desk {
    private final Map<Integer, Ticket> issued = new LinkedHashMap<>();
    private final Counter counter;
    Desk(Counter counter) { this.counter = counter; }

    @GetMapping("/preview")
    LocalDate preview(@RequestParam int days) {
        return counter.due(days);
    }

    @PostMapping
    synchronized ResponseEntity<Ticket> issue(@RequestBody Form form) {
        int id = issued.size() + 1;
        var ticket = new Ticket(id, form.device(), form.days());
        issued.put(id, ticket);
        return ResponseEntity.created(java.net.URI.create("/loans/" + id)).body(ticket);
    }

    @GetMapping("/{id}")
    synchronized ResponseEntity<Ticket> read(@PathVariable int id) {
        return ResponseEntity.of(Optional.ofNullable(issued.get(id)));
    }
}
