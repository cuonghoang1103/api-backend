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


    @Test void page() {
        try (var ctx = db()) {
            var devices = ctx.getBean(Devices.class);
            var loans = ctx.getBean(Loans.class);
            for (String code : List.of("Mic","Lens","Tripod")) {
                loans.save(new Loan(devices.save(new Device(code))));
            }
            var stats = ctx.getBean(EntityManagerFactory.class)
                .unwrap(org.hibernate.SessionFactory.class).getStatistics();
            stats.setStatisticsEnabled(true);
            stats.clear();
            var labels = ctx.getBean(Desk.class).labels(2);
            show(labels + " queries=" + stats.getPrepareStatementCount());
            assertEquals(List.of("Mic","Lens"), labels);
            assertEquals(1,stats.getPrepareStatementCount());
        }
    }

    @Test void occupied() {
        try (var ctx = db()) {
            var devices = ctx.getBean(Devices.class);
            devices.save(new Device("Mic"));
            var desk = ctx.getBean(Desk.class);
            desk.issue("Mic");
            assertThrows(IllegalStateException.class, () -> desk.issue("Mic"));
            show("loans=" + ctx.getBean(Loans.class).count());
            assertEquals(1,ctx.getBean(Loans.class).count());
        }
    }

    @Test void lockMode() {
        try (var ctx = db()) {
            var devices = ctx.getBean(Devices.class);
            devices.save(new Device("Mic"));
            var tx = new org.springframework.transaction.support.TransactionTemplate(
                ctx.getBean(org.springframework.transaction.PlatformTransactionManager.class));
            tx.executeWithoutResult(status -> {
                var em = org.springframework.orm.jpa.EntityManagerFactoryUtils
                    .getTransactionalEntityManager(ctx.getBean(EntityManagerFactory.class));
                var device = devices.locked("Mic").orElseThrow();
                show("mode=" + em.getLockMode(device));
                assertEquals(LockModeType.PESSIMISTIC_WRITE, em.getLockMode(device));
            });
            assertEquals(1,ctx.getBean(Devices.class).count());
        }
    }
}
