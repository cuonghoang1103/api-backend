import {project,java as j} from './_du-an.mjs';

const cookie=j`
@RestController
class Desk {
    private final Map<String,String> sessions = new HashMap<>(Map.of("R1","U1"));

    @PostMapping("/api/auth/refresh")
    synchronized ResponseEntity<String> refresh(@CookieValue("refresh") String old) {
        String owner = sessions.remove(old);
        if (owner == null) return ResponseEntity.status(401).build();

        String next = UUID.randomUUID().toString();
        sessions.put(next,owner);
        var cookie = ResponseCookie.from("refresh",next)
            .httpOnly(true).secure(true).sameSite("Lax").path("/api/auth").build();
        return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE,cookie.toString()).body(owner);
    }
}
`;
const cookieTest=j`
    MockMvc client = mvc(new Desk());

    org.springframework.mock.web.MockHttpServletResponse refresh(String value) throws Exception {
        return client.perform(post("/api/auth/refresh").secure(true)
            .cookie(new jakarta.servlet.http.Cookie("refresh",value))).andReturn().getResponse();
    }

    @Test void attributes() throws Exception {
        var response = refresh("R1");
        String header = response.getHeader("Set-Cookie");
        show("attributes=" + header.replaceFirst("refresh=[^;]+","refresh=[hidden]"));
        assertTrue(header.contains("HttpOnly"));
        assertTrue(header.contains("Secure"));
        assertTrue(header.contains("SameSite=Lax"));
        assertTrue(header.contains("Path=/api/auth"));
    }
    @Test void replay() throws Exception {
        var first = refresh("R1");
        var again = refresh("R1");
        show("first=" + first.getStatus() + " replay=" + again.getStatus());
        assertEquals(200,first.getStatus());
        assertEquals(401,again.getStatus());
    }
    @Test void rotates() throws Exception {
        var response = refresh("R1");
        String next = response.getHeader("Set-Cookie").split("[=;]")[1];
        assertNotEquals("R1",next);
        assertEquals("U1",refresh(next).getContentAsString());
    }
`;
project('215',cookie,[['sessions.remove(old)','sessions.get(old)'],
    ['.httpOnly(true).secure(true).sameSite("Lax")','.httpOnly(false).secure(true)']],
    cookieTest,'attributes replay',{mutation:['.sameSite("Lax")','.sameSite("Strict")']});

const cors=j`
@RestController
class Desk {
    @CrossOrigin(origins="https://desk.test", allowCredentials="true")
    @GetMapping("/api/loans")
    String list() { return "Mic"; }
}
`;
const corsTest=j`
    @Configuration
    @org.springframework.web.servlet.config.annotation.EnableWebMvc
    @Import(Desk.class)
    static class Web {}

    final org.springframework.web.context.support.AnnotationConfigWebApplicationContext web =
        new org.springframework.web.context.support.AnnotationConfigWebApplicationContext();
    MockMvc client;

    @org.junit.jupiter.api.BeforeEach
    void setup() {
        web.setServletContext(new org.springframework.mock.web.MockServletContext());
        web.register(Web.class);
        web.refresh();
        client = MockMvcBuilders.webAppContextSetup(web).build();
    }

    @org.junit.jupiter.api.AfterEach
    void close() { web.close(); }

    @Test void accepted() throws Exception {
        var result = client.perform(get("/api/loans").header("Origin","https://desk.test"));
        log(result).andExpect(status().isOk())
            .andExpect(header().string("Access-Control-Allow-Origin","https://desk.test"))
            .andExpect(header().string("Access-Control-Allow-Credentials","true"));
    }
    @Test void preflight() throws Exception {
        log(client.perform(options("/api/loans").header("Origin","https://desk.test")
            .header("Access-Control-Request-Method","GET")))
            .andExpect(status().isOk())
            .andExpect(header().string("Access-Control-Allow-Credentials","true"));
    }
    @Test void rejected() throws Exception {
        log(client.perform(get("/api/loans").header("Origin","https://other.test")))
            .andExpect(status().isForbidden());
    }
`;
project('215b',cors,[['allowCredentials="true"','allowCredentials="false"']],corsTest,'accepted preflight',
    {mutation:['https://desk.test','https://desk.test:8443']});
