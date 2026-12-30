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
    final Stock stock = new Stock();

    @GetMapping("/kits/{id}")
    String read(@PathVariable int id) {
        return stock.lookup(id);
    }
}

class Stock {
    int reads;
    String lookup(int id) {
        reads++;
        return "K" + id;
    }
}
