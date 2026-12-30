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


    void publish(boolean rollback, List<String> expected) {
        try (var ctx = context(Desk.class)) {
            var source = new org.springframework.jdbc.datasource.DriverManagerDataSource(
                "jdbc:h2:mem:receipts", "sa", "");
            var manager = new org.springframework.jdbc.datasource.DataSourceTransactionManager(source);
            var tx = new org.springframework.transaction.support.TransactionTemplate(manager);
            tx.executeWithoutResult(status -> {
                ctx.publishEvent(new Desk.Issued("M"));
                if (rollback) status.setRollbackOnly();
            });
            var receipts = ctx.getBean(Desk.class).receipts();
            show("rollback=" + rollback + " receipts=" + receipts);
            assertEquals(expected, receipts);
        }
    }

    @Test void saved() { publish(false, List.of("M")); }
    @Test void cancelled() { publish(true, List.of()); }
}
