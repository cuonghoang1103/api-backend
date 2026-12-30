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


    @Test void repeat() {
        try (var ctx = context(Desk.class)) {
            var desk = ctx.getBean(Desk.class);
            assertEquals("Mic", desk.label("M"));
            assertEquals("Mic", desk.label("M"));
            show("reads=" + desk.readCount());
            assertEquals(1, desk.readCount());
        }
    }
    @Test void separate() {
        try (var ctx = context(Desk.class)) {
            var desk = ctx.getBean(Desk.class);
            assertEquals("Mic", desk.label("M"));
            assertEquals("Lens", desk.label("L"));
            show("reads=" + desk.readCount());
            assertEquals(2, desk.readCount());
        }
    }

    @Test void changed() {
        try (var ctx = context(Desk.class)) {
            var desk = ctx.getBean(Desk.class);
            desk.label("M");
            desk.label("L");
            desk.rename("M","Studio");
            var label = desk.label("M");
            desk.label("L");
            show(label + " reads=" + desk.readCount());
            assertEquals("Studio",label);
            assertEquals(3,desk.readCount());
        }
    }
}
