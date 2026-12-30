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
import jakarta.persistence.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.WebApplicationType;

@Entity
class Device {
    @Id String code;
    boolean available = true;
    protected Device() {}
    Device(String code) { this.code = code; }
    String code() { return code; }
}

@Entity
class Loan {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    Long id;
    @ManyToOne(optional=false, fetch=FetchType.LAZY)
    Device device;
    int days;
    protected Loan() {}
    Loan(Device device, int days) {
        this.device = device;
        this.days = days;
    }
}

interface Devices extends JpaRepository<Device,String> {}
interface Loans extends JpaRepository<Loan,Long> {}

record Form(@NotBlank String device, @Min(1) @Max(14) int days) {}
record Ticket(long id, String device, int days) {}

@Service
class Counter {
    private final Devices devices;
    private final Loans loans;
    Counter(Devices devices, Loans loans) {
        this.devices = devices;
        this.loans = loans;
    }

    @Transactional(readOnly=true)
    public Optional<Ticket> find(long id) {
        return loans.findById(id).map(l -> new Ticket(l.id, l.device.code(), l.days));
    }

    @Transactional
    public Ticket issue(Form form) {
        var device = devices.findById(form.device()).orElseThrow();
        if (!device.available) throw new IllegalStateException("busy");
        device.available = false;
        var loan = loans.save(new Loan(device, form.days()));
        return new Ticket(loan.id, device.code, loan.days);
    }
}

@RestController
class Desk {
    private final Counter counter;
    Desk(Counter counter) { this.counter = counter; }

    @PostMapping("/loans")
    ResponseEntity<Ticket> issue(@Valid @RequestBody Form form) {
        Ticket ticket = counter.issue(form);
        return ResponseEntity.created(java.net.URI.create("/loans/" + ticket.id())).body(ticket);
    }

    @GetMapping("/loans/{id}")
    ResponseEntity<Ticket> read(@PathVariable long id) {
        return ResponseEntity.of(counter.find(id));
    }

    @ExceptionHandler(IllegalStateException.class)
    ProblemDetail busy() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,"busy");
    }
}
@RestControllerAdvice
class Errors {
    @ExceptionHandler(org.springframework.web.bind.MethodArgumentNotValidException.class)
    ProblemDetail invalid(org.springframework.web.bind.MethodArgumentNotValidException ex) {
        var problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Invalid loan");
        var fields = new TreeMap<String,String>();
        for (var error : ex.getBindingResult().getFieldErrors()) {
            fields.put(error.getField(), error.getCode());
        }
        problem.setProperty("errors", fields);
        return problem;
    }
}
