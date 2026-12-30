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

record Device(long id, String label, String locker) {}
record View(long id, String label) {}

@RestController
class Desk {
    @GetMapping("/device")
    Object read() {
        var device = new Device(7, "Mic", "B1");
        return new View(device.id(), device.label());
    }
}
