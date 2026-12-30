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

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import org.springframework.test.web.servlet.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

class DeskTest {
    static void show(String line) {
        System.out.println("OBS " + line);
    }

    static ResultActions log(ResultActions action) throws Exception {
        var response = action.andReturn().getResponse();
        show(response.getStatus() + " " + response.getContentAsString());
        return action;
    }

    static MockMvc mvc(Object controller) {
        return MockMvcBuilders.standaloneSetup(controller).build();
    }

    static AnnotationConfigApplicationContext context(Class<?>... configs) {
        return new AnnotationConfigApplicationContext(configs);
    }


    ResultActions send(byte[] bytes, String type) throws Exception {
        var file = new MockMultipartFile("file", "probe.png", type, bytes);
        return log(mvc(new Desk()).perform(multipart("/photo").file(file)));
    }
    @Test void forged() throws Exception {
        send(new byte[]{1,2}, "image/png").andExpect(status().isUnsupportedMediaType());
    }
    @Test void signature() throws Exception {
        send(new byte[]{(byte)137,80,78,71,13,10,26,10}, "text/plain")
            .andExpect(status().isOk());
    }
    @Test void oversized() throws Exception {
        send(new byte[1025], "image/png").andExpect(status().is(413));
    }
    @Test void truncated() throws Exception {
        var file = new MockMultipartFile("file", "cut.png", "image/png",
            new byte[]{(byte)137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82});
        log(mvc(new Desk()).perform(multipart("/photo").file(file).param("full","true")))
            .andExpect(status().isUnsupportedMediaType());
    }
    @Test void complete() throws Exception {
        var bytes = new java.io.ByteArrayOutputStream();
        var image = new java.awt.image.BufferedImage(1,1,java.awt.image.BufferedImage.TYPE_INT_RGB);
        javax.imageio.ImageIO.write(image, "png", bytes);
        var file = new MockMultipartFile("file", "ok.png", "image/png", bytes.toByteArray());
        log(mvc(new Desk()).perform(multipart("/photo").file(file).param("full","true")))
            .andExpect(status().isOk()).andExpect(content().string("decoded"));
    }
}
