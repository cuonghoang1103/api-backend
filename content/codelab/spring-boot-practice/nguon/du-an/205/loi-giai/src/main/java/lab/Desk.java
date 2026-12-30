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
    record Entry(int id, int time, String label) {}

    List<Integer> previous(List<Entry> entries, int time, int id) {
        return entries.stream()
            .filter(e -> e.time() < time || e.time() == time && e.id() < id)
            .sorted(Comparator.comparingInt(Entry::time).thenComparingInt(Entry::id).reversed())
            .limit(2).map(Entry::id).toList();
    }
}
