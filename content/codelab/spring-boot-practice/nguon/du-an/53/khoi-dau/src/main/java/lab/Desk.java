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

record Window(int start, int end) {
    @jakarta.validation.constraints.AssertTrue
    public boolean isOrdered() { return end >= start; }
}

@RestController
class Desk {
    @PostMapping("/shifts")
    String save(@Valid @RequestBody Window w) { return "ok"; }
}
