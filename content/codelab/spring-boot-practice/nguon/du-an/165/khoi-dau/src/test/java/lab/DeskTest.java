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


    com.zaxxer.hikari.HikariDataSource pool() throws java.sql.SQLException {
        var cfg = new com.zaxxer.hikari.HikariConfig();
        cfg.setJdbcUrl("jdbc:h2:mem:" + UUID.randomUUID());
        cfg.setMaximumPoolSize(1);
        cfg.setConnectionTimeout(300);
        var source = new com.zaxxer.hikari.HikariDataSource(cfg);
        try (var c = source.getConnection(); var statement = c.createStatement()) {
            statement.execute("create table loan(id int)");
            statement.execute("insert into loan values (1),(2)");
        }
        return source;
    }

    @Test void once() throws Exception {
        try (var source = pool()) {
            int result = new Desk().count(source);
            show("loans=" + result);
            assertEquals(2, result);
        }
    }

    @Test void twice() throws Exception {
        try (var source = pool()) {
            var desk = new Desk();
            show("first=" + desk.count(source));
            try {
                show("second=" + desk.count(source));
            } catch (java.sql.SQLTransientConnectionException e) {
                show(e.toString());
                for (var frame : e.getStackTrace()) {
                    if (frame.getClassName().equals("lab.Desk")) show("at " + frame);
                }
                throw e;
            }
            assertEquals(0, source.getHikariPoolMXBean().getActiveConnections());
        }
    }

    @Test void empty() throws Exception {
        try (var source = pool()) {
            try (var c = source.getConnection(); var stmt = c.createStatement()) {
                stmt.execute("delete from loan");
            }
            int result = new Desk().count(source);
            show("empty=" + result);
            assertEquals(0,result);
        }
    }
}
