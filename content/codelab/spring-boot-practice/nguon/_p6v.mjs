import './_p21.mjs';
import {projects,project,java as j} from './_du-an.mjs';

const config=j`
class Desk {
    String address(org.springframework.core.env.Environment environment) {
        return environment.getRequiredProperty("desk.catalogue");
    }
}
`;
const configTest=j`
    String address(String value) {
        var env = new org.springframework.mock.env.MockEnvironment()
            .withProperty("desk.catalogue", value);
        var result = new Desk().address(env);
        show("catalogue=" + result);
        return result;
    }

    @Test void staging() { assertEquals("stock-test",address("stock-test")); }
    @Test void production() { assertEquals("stock",address("stock")); }
    @Test void missing() {
        var env = new org.springframework.mock.env.MockEnvironment();
        assertThrows(IllegalStateException.class, () -> new Desk().address(env));
    }
`;
project('175',config,[['environment.getRequiredProperty("desk.catalogue")','"localhost"']],
    configTest,'staging production missing',
    {mutation:['getRequiredProperty("desk.catalogue")','getProperty("desk.catalogue","localhost")']});

const thymeleaf = '<dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-thymeleaf</artifactId></dependency>';
const views=j`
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
`;
const form=j`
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
`;
const formTest=views+j`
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
`;
project('196',form,[['if (errors.hasErrors()) return "form";','']],formTest,'days label',
    {dependencies:thymeleaf,mutation:['errors.hasErrors()','errors.hasFieldErrors("days")'],
     resources:{'src/main/resources/templates/form.html':`<form th:object="\${loan}">
  <input th:field="*{days}"><span id="days-error" th:errors="*{days}"></span>
  <input th:field="*{label}"><span id="label-error" th:errors="*{label}"></span>
</form>`}});

const layout=j`
@org.springframework.stereotype.Controller
class Desk {
    @GetMapping("/card")
    String card(@RequestParam String label, org.springframework.ui.Model model) {
        model.addAttribute("label",label);
        return "card";
    }
}
`;
const layoutTest=views+j`
    String card(String label) throws Exception {
        var result = render(new Desk()).perform(get("/card").param("label",label));
        return log(result).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
    }
    @Test void title() throws Exception {
        var html = card("Mic");
        assertTrue(html.contains("<header>Desk</header>"));
        assertTrue(html.contains("<strong>Mic</strong>"));
    }
    @Test void escaped() throws Exception {
        var html = card("<b>Lens</b>");
        assertTrue(html.contains("&lt;b&gt;Lens&lt;/b&gt;"));
        assertFalse(html.contains("<b>"));
    }
`;
const templates = {
    'src/main/resources/templates/card.html':
        '<main><div th:replace="~{parts :: banner}"></div><strong th:text="${label}"></strong></main>',
    'src/main/resources/templates/parts.html':
        '<header th:fragment="banner">Desk</header>'
};
project('196b',layout,[],layoutTest,'escaped',{dependencies:thymeleaf,resources:templates});
const cardPath = 'src/main/resources/templates/card.html';
projects['196b'].start[cardPath] = templates[cardPath].replace('th:text','th:utext');
projects['196b'].mutation = ['th:replace','th:remove'];
projects['196b'].mutationFile = cardPath;

const history=j`
class Desk {
    record Entry(int id, int time, String label) {}

    List<Integer> previous(List<Entry> entries, int time, int id) {
        return entries.stream()
            .filter(e -> e.time() < time || e.time() == time && e.id() < id)
            .sorted(Comparator.comparingInt(Entry::time).thenComparingInt(Entry::id).reversed())
            .limit(2).map(Entry::id).toList();
    }
}
`;
const historyTest=j`
    List<Desk.Entry> data = List.of(new Desk.Entry(1,5,"Mic"),
        new Desk.Entry(2,7,"Mic"), new Desk.Entry(3,7,"Mic"), new Desk.Entry(4,9,"Lens"));

    @Test void tie() {
        var result = new Desk().previous(data,7,3);
        show(result.toString());
        assertEquals(List.of(2,1),result);
    }
    @Test void first() {
        var result = new Desk().previous(data,10,1);
        show(result.toString());
        assertEquals(List.of(4,3),result);
    }
    @Test void end() {
        var result = new Desk().previous(data,5,1);
        show(result.toString());
        assertEquals(List.of(),result);
    }
`;
project('205',history,[['e.time() < time || e.time() == time && e.id() < id','e.time() < time']],
    historyTest,'tie',{mutation:['e.id() < id','e.id() <= id']});
