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


    void call(String path, String token, int expected) throws Exception {
        try (var ctx = new org.springframework.web.context.support.AnnotationConfigWebApplicationContext()) {
            ctx.setServletContext(new org.springframework.mock.web.MockServletContext());
            ctx.register(Desk.class);
            ctx.refresh();
            var client = MockMvcBuilders.webAppContextSetup(ctx)
                .apply(org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity())
                .build();
            var request = get(path);
            if (token != null) request.header("Authorization","Bearer " + token);
            log(client.perform(request)).andExpect(status().is(expected));
        }
    }

    @Test void guest() throws Exception { call("/catalogue",null,200); }
    @Test void anonymous() throws Exception { call("/loans/1",null,401); }
    @Test void rejected() throws Exception { call("/loans/1","bad",401); }
    @Test void owner() throws Exception { call("/loans/1","demo",200); }
    @Test void other() throws Exception { call("/loans/2","demo",403); }

    @Test void secondLookup() throws Exception {
        call("/loans/2","demo",403);
        call("/loans/1","demo",200);
    }
}
