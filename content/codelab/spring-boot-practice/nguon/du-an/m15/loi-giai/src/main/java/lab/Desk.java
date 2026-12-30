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

class Desk {
    private final Set<String> processed = new HashSet<>();
    private final List<String> receipts = new ArrayList<>();

    void receive(String eventId, String device) {
        if (processed.add(eventId)) receipts.add(device);
    }

    List<String> receipts() { return List.copyOf(receipts); }
}
