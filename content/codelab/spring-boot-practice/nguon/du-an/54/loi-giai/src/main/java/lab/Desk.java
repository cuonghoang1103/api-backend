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

interface Create {}
record Form(@NotBlank(groups=Create.class) String name, @Min(1) int days) {}

@RestController
class Desk {
    @PostMapping("/passes")
    String create(@Validated({Create.class, jakarta.validation.groups.Default.class})
                  @RequestBody Form form) { return "ok"; }
}
