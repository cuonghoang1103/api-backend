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

@Configuration(proxyBeanMethods = false)
class Desk {
    @Bean List<String> ledger() { return new ArrayList<>(); }
    @Bean Writer writer(List<String> ledger) { return new Writer(ledger); }
}

record Writer(List<String> rows) {
    void add(String item) { rows.add(item); }
}
