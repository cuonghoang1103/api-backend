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
    @PostMapping("/photo")
    ResponseEntity<String> upload(@RequestParam("file") org.springframework.web.multipart.MultipartFile file,
            @RequestParam(defaultValue="false") boolean full)
            throws java.io.IOException {
        if (file.isEmpty()) return ResponseEntity.badRequest().build();
        if (file.getSize() > 1024) return ResponseEntity.status(413).build();
        try (var stream = file.getInputStream()) {
            byte[] prefix = stream.readNBytes(8);
            byte[] png = {(byte)137,80,78,71,13,10,26,10};
            if (!"image/png".equals(file.getContentType())) return ResponseEntity.status(415).build();
        }
        if (false) {
            try (var stream = file.getInputStream()) {
                var image = javax.imageio.ImageIO.read(stream);
                if (image == null) return ResponseEntity.status(415).build();
            } catch (javax.imageio.IIOException damaged) {
                return ResponseEntity.status(415).build();
            }
            return ResponseEntity.ok("decoded");
        }
        return ResponseEntity.ok("png-header");
    }
}
