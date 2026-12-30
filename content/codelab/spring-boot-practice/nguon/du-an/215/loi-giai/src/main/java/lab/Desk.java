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

@RestController
class Desk {
    private final Map<String,String> sessions = new HashMap<>(Map.of("R1","U1"));

    @PostMapping("/api/auth/refresh")
    synchronized ResponseEntity<String> refresh(@CookieValue("refresh") String old) {
        String owner = sessions.remove(old);
        if (owner == null) return ResponseEntity.status(401).build();

        String next = UUID.randomUUID().toString();
        sessions.put(next,owner);
        var cookie = ResponseCookie.from("refresh",next)
            .httpOnly(true).secure(true).sameSite("Lax").path("/api/auth").build();
        return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE,cookie.toString()).body(owner);
    }
}
