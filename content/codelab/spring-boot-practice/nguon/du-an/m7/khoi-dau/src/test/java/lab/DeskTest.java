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

    static org.springframework.context.ConfigurableApplicationContext db() {
        return new SpringApplicationBuilder(App.class)
            .web(WebApplicationType.NONE)
            .properties("spring.datasource.url=jdbc:h2:mem:desk",
                        "spring.jpa.hibernate.ddl-auto=create-drop",
                        "spring.jpa.show-sql=true",
                        "spring.main.banner-mode=off",
                        "logging.level.root=WARN")
            .run();
    }


    @Test void issued() throws Exception {
        try (var ctx = db()) {
            var devices = ctx.getBean(Devices.class);
            devices.save(new Device("Mic"));
            var client = mvc(ctx.getBean(Desk.class));
            var payload = "{\"device\":\"Mic\",\"days\":2}";
            log(client.perform(post("/loans").contentType("application/json").content(payload)))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.device").value("Mic"));
            log(client.perform(get("/loans/1"))).andExpect(status().isOk())
                .andExpect(jsonPath("$.device").value("Mic"))
                .andExpect(jsonPath("$.days").value(2));
            assertFalse(devices.findById("Mic").orElseThrow().available);
            assertEquals(1,ctx.getBean(Loans.class).count());
        }
    }

    @Test void duplicate() throws Exception {
        try (var ctx = db()) {
            ctx.getBean(Devices.class).save(new Device("Mic"));
            var client = mvc(ctx.getBean(Desk.class));
            var body = "{\"device\":\"Mic\",\"days\":2}";
            client.perform(post("/loans").contentType("application/json").content(body));
            log(client.perform(post("/loans").contentType("application/json").content(body)))
                .andExpect(status().isConflict());
            assertEquals(1,ctx.getBean(Loans.class).count());
        }
    }

    @Test void invalid() throws Exception {
        try (var ctx = db()) {
            var client = MockMvcBuilders.standaloneSetup(ctx.getBean(Desk.class))
                .setControllerAdvice(ctx.getBean(Errors.class)).build();
            log(client.perform(post("/loans").contentType("application/json")
                .content("{\"device\":\"Mic\",\"days\":0}"))).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.days").value("Min"));
            assertEquals(0,ctx.getBean(Loans.class).count());
        }
    }
}
