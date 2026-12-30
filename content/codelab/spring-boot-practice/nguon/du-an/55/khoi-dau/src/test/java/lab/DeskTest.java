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


    final Clock fixed = Clock.fixed(Instant.parse("2030-02-27T12:00:00Z"), ZoneOffset.UTC);
    final Desk desk = new Desk(new Counter(fixed, new Limits(14)));
    final MockMvc client = MockMvcBuilders.standaloneSetup(desk)
        .setControllerAdvice(new Errors()).build();
    final String body = "{\"device\":\"Mic\",\"days\":2}";

    @Test void preview() throws Exception {
        log(client.perform(get("/loans/preview").param("days","2")))
            .andExpect(status().isOk()).andExpect(jsonPath("$").value("2030-03-01"));
    }

    @Test void location() throws Exception {
        var action = log(client.perform(post("/loans").contentType("application/json").content(body)));
        show("Location=" + action.andReturn().getResponse().getHeader("Location"));
        action.andExpect(status().isCreated()).andExpect(header().string("Location","/loans/1"));
    }

    @Test void fetch() throws Exception {
        client.perform(post("/loans").contentType("application/json").content(body));
        log(client.perform(get("/loans/1"))).andExpect(status().isOk())
            .andExpect(jsonPath("$.device").value("Mic")).andExpect(jsonPath("$.days").value(2));
    }

    @Test void missing() throws Exception {
        log(client.perform(get("/loans/3"))).andExpect(status().isNotFound());
    }

    @Test void fields() throws Exception {
        log(client.perform(post("/loans").contentType("application/json")
                .content("{\"device\":\"\",\"days\":0}")))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errors.device").value("NotBlank"))
            .andExpect(jsonPath("$.errors.days").value("Min"));
    }
    @Test void limit() throws Exception {
        log(client.perform(post("/loans").contentType("application/json")
                .content("{\"device\":\"Mic\",\"days\":15}")))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.days").value("Max"));
    }
}
