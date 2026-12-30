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
    @GetMapping("/loans/{id}")
    ResponseEntity<String> read(@PathVariable int id, java.security.Principal caller) {
        if (id != 1) return ResponseEntity.notFound().build();
        if (!"U1".equals(caller.getName())) return ResponseEntity.notFound().build();
        return ResponseEntity.ok("Mic");
    }
}
