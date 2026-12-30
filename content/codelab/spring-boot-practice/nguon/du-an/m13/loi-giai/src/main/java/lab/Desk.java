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
    record Failure(String code, String field) {}

    @GetMapping("/loans")
    ResponseEntity<?> page(@RequestParam int size) {
        if (size < 1 || size > 20) {
            return ResponseEntity.badRequest().body(new Failure("RANGE", "size"));
        }
        return ResponseEntity.ok(List.of(7, 8).stream().limit(size).toList());
    }
}
