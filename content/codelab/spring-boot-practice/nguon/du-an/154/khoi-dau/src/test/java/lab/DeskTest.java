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

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import org.springframework.test.web.servlet.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

class DeskTest {
    static void show(String line) {
        System.out.println("OBS " + line);
    }

    static ResultActions log(ResultActions action) throws Exception {
        var response = action.andReturn().getResponse();
        show(response.getStatus() + " " + response.getContentAsString());
        return action;
    }

    static MockMvc mvc(Object controller) {
        return MockMvcBuilders.standaloneSetup(controller).build();
    }

    static AnnotationConfigApplicationContext context(Class<?>... configs) {
        return new AnnotationConfigApplicationContext(configs);
    }


    final io.micrometer.prometheusmetrics.PrometheusMeterRegistry registry =
        new io.micrometer.prometheusmetrics.PrometheusMeterRegistry(
            io.micrometer.prometheusmetrics.PrometheusConfig.DEFAULT);
    final Desk desk = new Desk(registry);

    @Test void outage() {
        desk.check(false);
        show(desk.health().getStatus().getCode());
        assertEquals("DOWN",desk.health().getStatus().getCode());
    }

    @Test void recovery() {
        desk.check(false);
        desk.check(true);
        show("recovered=" + desk.health().getStatus().getCode());
        assertEquals("UP",desk.health().getStatus().getCode());
    }

    @Test void counters() {
        desk.check(false);
        desk.check(true);
        desk.check(true);
        var lines = registry.scrape().lines().filter(l -> l.startsWith("desk_checks_total")).sorted().toList();
        lines.forEach(DeskTest::show);
        assertEquals(2,registry.get("desk.checks").tag("result","ok").counter().count());
        assertEquals(1,registry.get("desk.checks").tag("result","failed").counter().count());
    }
}
