import { project, java as j } from './_du-an.mjs';
import { rules } from './_p3.mjs';

project('41', j`
@RestController
@RequestMapping("/boxes")
class Desk {
    @GetMapping("/{id}")
    String box(@PathVariable int id) { return "B" + id; }

    @GetMapping("/latest")
    String latest() { return box(7); }
}
`, [['@GetMapping("/latest")','@GetMapping("/last")']], j`
    @Test void literal() throws Exception {
        log(mvc(new Desk()).perform(get("/boxes/latest")))
            .andExpect(status().isOk()).andExpect(content().string("B7"));
    }

    @Test void number() throws Exception {
        log(mvc(new Desk()).perform(get("/boxes/2"))).andExpect(content().string("B2"));
    }

    @Test void wrongVerb() throws Exception {
        log(mvc(new Desk()).perform(post("/boxes/2"))).andExpect(status().isMethodNotAllowed())
            .andExpect(header().string("Allow","GET"));
    }
`, 'literal');

project('42', j`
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
`, [['return new View(device.id(), device.label());','return device;']], j`
    @Test void publicView() throws Exception {
        log(mvc(new Desk()).perform(get("/device"))).andExpect(status().isOk())
            .andExpect(jsonPath("$.locker").doesNotExist());
    }

    @Test void identity() throws Exception {
        mvc(new Desk()).perform(get("/device")).andExpect(jsonPath("$.id").value(7))
            .andExpect(jsonPath("$.label").value("Mic"));
    }
`, 'publicView');

project('43', j`
record Request(String label, int copies) {}

@RestController
class Desk {
    @PostMapping(path="/labels", consumes="application/json", produces="application/json")
    Request print(@RequestBody Request input) { return input; }
}
`, [['@RequestBody ','']], j`
    @Test void json() throws Exception {
        log(mvc(new Desk()).perform(post("/labels").contentType("application/json")
                .content("{\"label\":\"Mic\",\"copies\":2}")))
            .andExpect(status().isOk()).andExpect(jsonPath("$.copies").value(2));
    }

    @Test void missing() throws Exception {
        log(mvc(new Desk()).perform(post("/labels").contentType("application/json")
                .content("{\"label\":\"Mic\"}"))).andExpect(status().isBadRequest());
    }

    @Test void media() throws Exception {
        log(mvc(new Desk()).perform(post("/labels").contentType("text/plain")
                .content("Mic"))).andExpect(status().isUnsupportedMediaType());
    }
`, 'json');

project('44', j`
@RestController
class Desk {
    @GetMapping("/ping")
    void ping(jakarta.servlet.http.HttpServletResponse response) throws java.io.IOException {
        response.getWriter().write("ok");
        response.flushBuffer();
    }
}

class Trace extends org.springframework.web.filter.OncePerRequestFilter {
    @Override
    protected void doFilterInternal(jakarta.servlet.http.HttpServletRequest request,
            jakarta.servlet.http.HttpServletResponse response, jakarta.servlet.FilterChain chain)
            throws java.io.IOException, jakarta.servlet.ServletException {
        response.setHeader("X-Trace", "t7");
        chain.doFilter(request, response);
    }
}
`, [['response.setHeader("X-Trace", "t7");\n        chain.doFilter(request, response);','chain.doFilter(request, response);\n        if (!response.isCommitted()) response.setHeader("X-Trace", "t7");']], j`
    final MockMvc client = MockMvcBuilders.standaloneSetup(new Desk())
        .addFilters(new Trace()).build();

    @Test void traced() throws Exception {
        var action = log(client.perform(get("/ping")));
        show("X-Trace=" + action.andReturn().getResponse().getHeader("X-Trace"));
        action.andExpect(header().string("X-Trace","t7"));
    }

    @Test void unknown() throws Exception {
        log(client.perform(get("/no-route"))).andExpect(status().isNotFound());
    }
`, 'traced');

project('45', j`
@RestController
class Desk {
    @DeleteMapping("/tags/{id}")
    ResponseEntity<Void> remove(@PathVariable int id) {
        return ResponseEntity.noContent().build();
    }
}
`, [['ResponseEntity.noContent()','ResponseEntity.ok()']], j`
    @Test void remove() throws Exception {
        log(mvc(new Desk()).perform(delete("/tags/8"))).andExpect(status().isNoContent())
            .andExpect(content().string(""));
    }

    @Test void invalid() throws Exception {
        log(mvc(new Desk()).perform(delete("/tags/oops"))).andExpect(status().isBadRequest());
    }
`, 'remove');

export const api = rules.replace('class Desk {','class LoanConfig {') + j`
record Form(String device, int days) {}
record Ticket(int id, String device, int days) {}

@RestController
@RequestMapping("/loans")
class Desk {
    private final Map<Integer, Ticket> issued = new LinkedHashMap<>();
    private final Counter counter;
    Desk(Counter counter) { this.counter = counter; }

    @GetMapping("/preview")
    LocalDate preview(@RequestParam int days) {
        return counter.due(days);
    }

    @PostMapping
    synchronized ResponseEntity<Ticket> issue(@RequestBody Form form) {
        int id = issued.size() + 1;
        var ticket = new Ticket(id, form.device(), form.days());
        issued.put(id, ticket);
        return ResponseEntity.created(java.net.URI.create("/loans/" + id)).body(ticket);
    }

    @GetMapping("/{id}")
    synchronized ResponseEntity<Ticket> read(@PathVariable int id) {
        return ResponseEntity.of(Optional.ofNullable(issued.get(id)));
    }
}
`;
export const issue = j`
    final Clock fixed = Clock.fixed(Instant.parse("2030-02-27T12:00:00Z"), ZoneOffset.UTC);
    final Desk desk = new Desk(new Counter(fixed, new Limits(14)));
    final MockMvc client = mvc(desk);
    final String body = "{\"device\":\"Mic\",\"days\":2}";

    @Test void preview() throws Exception {
        log(client.perform(get("/loans/preview").param("days","2")))
            .andExpect(status().isOk()).andExpect(jsonPath("$").value("2030-03-01"));
    }

    @Test void location() throws Exception {
        var action = log(client.perform(post("/loans").contentType("application/json").content(body)));
        show("Location=" + action.andReturn().getResponse().getHeader("Location"));
        action.andExpect(status().isCreated()).andExpect(header().string("Location","/loans/1"));
    }

    @Test void fetch() throws Exception {
        client.perform(post("/loans").contentType("application/json").content(body));
        log(client.perform(get("/loans/1"))).andExpect(status().isOk())
            .andExpect(jsonPath("$.device").value("Mic")).andExpect(jsonPath("$.days").value(2));
    }

    @Test void missing() throws Exception {
        log(client.perform(get("/loans/3"))).andExpect(status().isNotFound());
    }
`;
export const app = j`
package lab;

import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.SpringApplication;

@SpringBootApplication
public class App {
    public static void main(String[] args) {
        SpringApplication.run(App.class, args);
    }
}
`;
const opts = {app,props:'server.address=127.0.0.1\nserver.port=8090\ndesk.days=14'};
project('46',api,[['ResponseEntity.created(java.net.URI.create("/loans/" + id))','ResponseEntity.ok()'],['ResponseEntity.of(Optional.ofNullable(issued.get(id)))','ResponseEntity.ok(issued.get(id))']],issue,'location missing',opts);
project('m5',api,[['issued.put(id, ticket);','// missing write']],issue+j`
    @Test void second() throws Exception {
        client.perform(post("/loans").contentType("application/json").content(body));
        log(client.perform(post("/loans").contentType("application/json").content(body)))
            .andExpect(jsonPath("$.id").value(2));
    }
`,'fetch second',opts);
