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


    MockMvc client = mvc(new Desk());

    org.springframework.mock.web.MockHttpServletResponse refresh(String value) throws Exception {
        return client.perform(post("/api/auth/refresh").secure(true)
            .cookie(new jakarta.servlet.http.Cookie("refresh",value))).andReturn().getResponse();
    }

    @Test void attributes() throws Exception {
        var response = refresh("R1");
        String header = response.getHeader("Set-Cookie");
        show("attributes=" + header.replaceFirst("refresh=[^;]+","refresh=[hidden]"));
        assertTrue(header.contains("HttpOnly"));
        assertTrue(header.contains("Secure"));
        assertTrue(header.contains("SameSite=Lax"));
        assertTrue(header.contains("Path=/api/auth"));
    }
    @Test void replay() throws Exception {
        var first = refresh("R1");
        var again = refresh("R1");
        show("first=" + first.getStatus() + " replay=" + again.getStatus());
        assertEquals(200,first.getStatus());
        assertEquals(401,again.getStatus());
    }
    @Test void rotates() throws Exception {
        var response = refresh("R1");
        String next = response.getHeader("Set-Cookie").split("[=;]")[1];
        assertNotEquals("R1",next);
        assertEquals("U1",refresh(next).getContentAsString());
    }
}
