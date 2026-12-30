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
class Desk {
    @Bean Clock clock() { return Clock.systemUTC(); }
    @Bean Counter counter(Clock clock, Limits limits) {
        return new Counter(clock, limits);
    }
}

@ConfigurationProperties("desk")
@Validated
record Limits(@Min(1) int days) {}

record Counter(Clock clock, Limits limits) {
    LocalDate due(int days) {
        if (days < 1 || days > limits.days()) throw new IllegalArgumentException("days");
        return LocalDate.now(clock).plusDays(days);
    }
}
