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
@org.springframework.web.servlet.config.annotation.EnableWebMvc
@org.springframework.security.config.annotation.web.configuration.EnableWebSecurity
class Desk {
    @Bean
    org.springframework.security.web.SecurityFilterChain chain(
            org.springframework.security.config.annotation.web.builders.HttpSecurity http) throws Exception {
        return http.authorizeHttpRequests(rules -> rules
                .requestMatchers("/catalogue").authenticated()
                .anyRequest().authenticated())
            .oauth2ResourceServer(server -> server.jwt(
                org.springframework.security.config.Customizer.withDefaults()))
            .build();
    }

    @Bean
    org.springframework.security.oauth2.jwt.JwtDecoder decoder() {
        return token -> {
            if (!token.equals("demo")) throw new org.springframework.security.oauth2.jwt.BadJwtException("invalid");
            return org.springframework.security.oauth2.jwt.Jwt.withTokenValue(token)
                .header("alg","fixture").subject("U1").build();
        };
    }

    @Bean Api api() { return new Api(); }
}

@RestController
class Api {
    @GetMapping("/catalogue")
    String catalogue() { return "Mic"; }

    @GetMapping("/loans/{id}")
    ResponseEntity<String> loan(@PathVariable int id, java.security.Principal user) {
        String owner = id == 1 ? "U1" : "U2";
        if (!owner.equals(user.getName())) return ResponseEntity.status(403).build();
        return ResponseEntity.ok("Mic");
    }
}
