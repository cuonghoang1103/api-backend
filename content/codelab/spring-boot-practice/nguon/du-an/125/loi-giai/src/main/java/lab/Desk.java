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
    record Loan(int id, int due) {}

    @GetMapping("/loans")
    List<Integer> page(@RequestParam int after) {
        return List.of(new Loan(8,4), new Loan(7,4), new Loan(2,5)).stream()
            .sorted(Comparator.comparingInt(Loan::due).thenComparingInt(Loan::id))
            .skip(after).limit(2).map(Loan::id).toList();
    }
}
