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


    MockMvc render(Desk desk) {
        var resolver = new org.thymeleaf.templateresolver.ClassLoaderTemplateResolver();
        resolver.setPrefix("templates/");
        resolver.setSuffix(".html");
        resolver.setTemplateMode("HTML");
        var engine = new org.thymeleaf.spring6.SpringTemplateEngine();
        engine.setTemplateResolver(resolver);
        var views = new org.thymeleaf.spring6.view.ThymeleafViewResolver();
        views.setTemplateEngine(engine);
        return MockMvcBuilders.standaloneSetup(desk).setViewResolvers(views).build();
    }

    @Test void days() throws Exception {
        var result = render(new Desk()).perform(post("/loans").param("days","0").param("label","Mic"));
        log(result).andExpect(status().isOk()).andExpect(view().name("form"))
            .andExpect(model().attributeHasFieldErrors("loan","days"))
            .andExpect(content().string(org.hamcrest.Matchers.containsString("id=\"days-error\">MIN")));
    }
    @Test void label() throws Exception {
        var result = render(new Desk()).perform(post("/loans").param("days","2").param("label",""));
        log(result).andExpect(status().isOk()).andExpect(view().name("form"))
            .andExpect(model().attributeHasFieldErrors("loan","label"))
            .andExpect(content().string(org.hamcrest.Matchers.containsString("id=\"label-error\">REQUIRED")));
    }
    @Test void valid() throws Exception {
        log(render(new Desk()).perform(post("/loans").param("days","2").param("label","Mic")))
            .andExpect(status().is3xxRedirection()).andExpect(redirectedUrl("/loans"));
    }
}
