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


    final ApplicationContextRunner runner = new ApplicationContextRunner()
        .withUserConfiguration(Desk.class);

    @Test void policy() {
        runner.withPropertyValues("desk.days=2").run(ctx -> {
            var counter = ctx.getBean(Counter.class);
            show("limit=" + counter.limits().days());
            assertThrows(IllegalArgumentException.class, () -> counter.due(3));
        });
    }

    @Test void invalid() {
        runner.withPropertyValues("desk.days=0").run(ctx -> assertNotNull(ctx.getStartupFailure()));
    }

    @Test void configured() {
        runner.withPropertyValues("desk.days=9").run(ctx ->
            assertDoesNotThrow(() -> ctx.getBean(Counter.class).due(8)));
    }
}
