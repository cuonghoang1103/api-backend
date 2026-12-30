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

@Configuration
@org.springframework.transaction.annotation.EnableTransactionManagement
class Desk {
    @Bean
    org.springframework.transaction.PlatformTransactionManager manager() {
        return new org.springframework.jdbc.datasource.DataSourceTransactionManager(
            new org.springframework.jdbc.datasource.DriverManagerDataSource("jdbc:h2:mem:tx"));
    }
    @Bean Worker worker() { return new Worker(); }
}

class Worker {
    @Transactional
    public boolean batch() { return item(); }

    @Transactional
    public boolean item() {
        return org.springframework.transaction.support.TransactionSynchronizationManager
            .isActualTransactionActive();
    }
}
