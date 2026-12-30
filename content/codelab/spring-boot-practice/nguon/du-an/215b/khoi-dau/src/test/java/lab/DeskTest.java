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


    @Configuration
    @org.springframework.web.servlet.config.annotation.EnableWebMvc
    @Import(Desk.class)
    static class Web {}

    final org.springframework.web.context.support.AnnotationConfigWebApplicationContext web =
        new org.springframework.web.context.support.AnnotationConfigWebApplicationContext();
    MockMvc client;

    @org.junit.jupiter.api.BeforeEach
    void setup() {
        web.setServletContext(new org.springframework.mock.web.MockServletContext());
        web.register(Web.class);
        web.refresh();
        client = MockMvcBuilders.webAppContextSetup(web).build();
    }

    @org.junit.jupiter.api.AfterEach
    void close() { web.close(); }

    @Test void accepted() throws Exception {
        var result = client.perform(get("/api/loans").header("Origin","https://desk.test"));
        log(result).andExpect(status().isOk())
            .andExpect(header().string("Access-Control-Allow-Origin","https://desk.test"))
            .andExpect(header().string("Access-Control-Allow-Credentials","true"));
    }
    @Test void preflight() throws Exception {
        log(client.perform(options("/api/loans").header("Origin","https://desk.test")
            .header("Access-Control-Request-Method","GET")))
            .andExpect(status().isOk())
            .andExpect(header().string("Access-Control-Allow-Credentials","true"));
    }
    @Test void rejected() throws Exception {
        log(client.perform(get("/api/loans").header("Origin","https://other.test")))
            .andExpect(status().isForbidden());
    }
}
