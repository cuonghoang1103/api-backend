import {project,java as j} from './_du-an.mjs';

export const security = ['security','security-oauth2-resource-server','security-test'].map(name=>
    '<dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-'+name+'</artifactId></dependency>').join('\n');
export const auth = j`
@Configuration
@org.springframework.web.servlet.config.annotation.EnableWebMvc
@org.springframework.security.config.annotation.web.configuration.EnableWebSecurity
class Desk {
    @Bean
    org.springframework.security.web.SecurityFilterChain chain(
            org.springframework.security.config.annotation.web.builders.HttpSecurity http) throws Exception {
        return http.authorizeHttpRequests(rules -> rules
                .requestMatchers("/catalogue").permitAll()
                .anyRequest().authenticated())
            .oauth2ResourceServer(server -> server.jwt(
                org.springframework.security.config.Customizer.withDefaults()))
            .build();
    }

    @Bean
    org.springframework.security.oauth2.jwt.JwtDecoder decoder() {
        return token -> {
            if (!token.equals("demo")) throw new org.springframework.security.oauth2.jwt.BadJwtException("invalid");
            return org.springframework.security.oauth2.jwt.Jwt.withTokenValue(token)
                .header("alg","fixture").subject("U1").build();
        };
    }

    @Bean Api api() { return new Api(); }
}

@RestController
class Api {
    @GetMapping("/catalogue")
    String catalogue() { return "Mic"; }

    @GetMapping("/loans/{id}")
    ResponseEntity<String> loan(@PathVariable int id, java.security.Principal user) {
        String owner = id == 1 ? "U1" : "U2";
        if (!owner.equals(user.getName())) return ResponseEntity.status(403).build();
        return ResponseEntity.ok("Mic");
    }
}
`;
export const secureTests = j`
    void call(String path, String token, int expected) throws Exception {
        try (var ctx = new org.springframework.web.context.support.AnnotationConfigWebApplicationContext()) {
            ctx.setServletContext(new org.springframework.mock.web.MockServletContext());
            ctx.register(Desk.class);
            ctx.refresh();
            var client = MockMvcBuilders.webAppContextSetup(ctx)
                .apply(org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity())
                .build();
            var request = get(path);
            if (token != null) request.header("Authorization","Bearer " + token);
            log(client.perform(request)).andExpect(status().is(expected));
        }
    }

    @Test void guest() throws Exception { call("/catalogue",null,200); }
    @Test void anonymous() throws Exception { call("/loans/1",null,401); }
    @Test void rejected() throws Exception { call("/loans/1","bad",401); }
    @Test void owner() throws Exception { call("/loans/1","demo",200); }
    @Test void other() throws Exception { call("/loans/2","demo",403); }
`;
project('97',auth,[['.requestMatchers("/catalogue").permitAll()','.requestMatchers("/catalogue").authenticated()']],secureTests,'guest',
    {dependencies:security,mutation:['.anyRequest().authenticated()','.anyRequest().permitAll()']});
project('m10',auth,[['if (!owner.equals(user.getName()))','if (false)']],secureTests,'other',
    {dependencies:security,mutation:['!owner.equals(user.getName())','owner.equals(user.getName())']});
