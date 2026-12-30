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

@Configuration
@org.springframework.cache.annotation.EnableCaching
class Desk {
    final Map<String, String> labels = new HashMap<>(Map.of("M","Mic","L","Lens"));
    private int reads;
    public int readCount() { return reads; }

    @Bean
    org.springframework.cache.CacheManager manager() {
        return new org.springframework.cache.concurrent.ConcurrentMapCacheManager("gear");
    }

    @org.springframework.cache.annotation.Cacheable("gear")
    public String label(String id) {
        reads++;
        return labels.get(id);
    }

    @org.springframework.cache.annotation.CacheEvict(value="gear", key="#p0")
    public void rename(String id, String name) {
        labels.put(id, name);
    }
}
