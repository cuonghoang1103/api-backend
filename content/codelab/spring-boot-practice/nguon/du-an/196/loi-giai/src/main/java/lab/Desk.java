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

@org.springframework.stereotype.Controller
class Desk {
    record Loan(@jakarta.validation.constraints.Min(value=1,message="MIN") int days,
                @NotBlank(message="REQUIRED") String label) {}

    @PostMapping("/loans")
    String submit(@Valid @ModelAttribute("loan") Loan loan,
                  org.springframework.validation.BindingResult errors) {
        if (errors.hasErrors()) return "form";
        return "redirect:/loans";
    }
}
