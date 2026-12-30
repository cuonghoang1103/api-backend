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

@Configuration
class Desk {
    @Bean @Scope("prototype")
    StringBuilder slip() { return new StringBuilder(); }

    @Bean
    Counter counter(org.springframework.beans.factory.ObjectProvider<StringBuilder> slips) {
        var cached = slips.getObject();
        return new Counter(() -> cached);
    }
}
record Counter(java.util.function.Supplier<StringBuilder> slips) {
    String print(String name) { return slips.get().append(name).toString(); }
}
