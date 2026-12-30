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

@org.springframework.stereotype.Component
class Desk implements org.springframework.boot.health.contributor.HealthIndicator {
    private final io.micrometer.core.instrument.MeterRegistry registry;
    private boolean available = true;

    Desk(io.micrometer.core.instrument.MeterRegistry registry) {
        this.registry = registry;
    }

    void check(boolean reachable) {
        available = reachable;
        registry.counter("desk.checks", "result", reachable ? "ok" : "failed").increment();
    }

    @Override public org.springframework.boot.health.contributor.Health health() {
        var status = available
            ? org.springframework.boot.health.contributor.Health.up()
            : org.springframework.boot.health.contributor.Health.down();
        return status.build();
    }
}
