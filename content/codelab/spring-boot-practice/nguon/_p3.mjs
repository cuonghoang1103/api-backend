import { project, java as j } from './_du-an.mjs';

project('30', j`
@RestController
class Desk {
    final Stock stock = new Stock();

    @GetMapping("/kits/{id}")
    String read(@PathVariable int id) {
        return stock.lookup(id);
    }
}

class Stock {
    int reads;
    String lookup(int id) {
        reads++;
        return "K" + id;
    }
}
`, [['/kits/{id}', '/kit/{id}']], j`
    @Test void matched() throws Exception {
        var desk = new Desk();
        log(mvc(desk).perform(get("/kits/8"))).andExpect(status().isOk())
            .andExpect(content().string("K8"));
        assertEquals(1, desk.stock.reads);
    }

    @Test void conversion() throws Exception {
        var desk = new Desk();
        log(mvc(desk).perform(get("/kits/xyz"))).andExpect(status().isBadRequest());
        assertEquals(0, desk.stock.reads);
    }
`, 'matched conversion');

project('31', j`
@Configuration
class Desk {
    @Bean
    @Lazy
    Printer printer() {
        return new Printer();
    }
}

class Printer {
    Printer() { System.out.println("OBS printer created"); }
}
`, [['@Lazy','']], j`
    @Test void coldStart() {
        try (var ctx = context(Desk.class)) {
            boolean ready = ctx.getBeanFactory().containsSingleton("printer");
            show("ready=" + ready);
            assertFalse(ready);
        }
    }

    @Test void samePrinter() {
        try (var ctx = context(Desk.class)) {
            var a = ctx.getBean(Printer.class);
            var b = ctx.getBean("printer");
            show("same=" + (a == b));
            assertSame(a, b);
        }
    }
`, 'coldStart');

project('32', j`
interface Label { String text(); }

@Configuration
class Desk {
    @Bean Label dry() { return () -> "DRY"; }
    @Bean Label wet() { return () -> "WET"; }
    @Bean String label(@Qualifier("wet") Label source) { return source.text(); }
}
`, [['@Qualifier("wet") ','']], j`
    @Test void wetBench() {
        try (var ctx = context(Desk.class)) {
            show(ctx.getBean(String.class));
            assertEquals("WET", ctx.getBean(String.class));
            assertEquals(2, ctx.getBeansOfType(Label.class).size());
        }
    }

    @Test void dryBench() {
        assertEquals("DRY", new Desk().dry().text());
    }
`, 'wetBench');

project('33', j`
@Configuration(proxyBeanMethods = false)
class Desk {
    @Bean List<String> ledger() { return new ArrayList<>(); }
    @Bean Writer writer(List<String> ledger) { return new Writer(ledger); }
}

record Writer(List<String> rows) {
    void add(String item) { rows.add(item); }
}
`, [['writer(List<String> ledger) { return new Writer(ledger);','writer() { return new Writer(ledger());']], j`
    @Test void sharedLedger() {
        try (var ctx = context(Desk.class)) {
            ctx.getBean(Writer.class).add("lens");
            var rows = ctx.getBean("ledger");
            show(rows.toString());
            assertEquals(List.of("lens"), rows);
        }
    }

    @Test void independentContexts() {
        try (var a = context(Desk.class); var b = context(Desk.class)) {
            assertNotSame(a.getBean("ledger"), b.getBean("ledger"));
        }
    }
`, 'sharedLedger');

project('34', j`
@Configuration
class Desk {
    @Bean @Scope("prototype")
    StringBuilder slip() { return new StringBuilder(); }

    @Bean
    Counter counter(org.springframework.beans.factory.ObjectProvider<StringBuilder> slips) {
        return new Counter(slips::getObject);
    }
}
record Counter(java.util.function.Supplier<StringBuilder> slips) {
    String print(String name) { return slips.get().append(name).toString(); }
}
`, [['return new Counter(slips::getObject);', 'var cached = slips.getObject();\n        return new Counter(() -> cached);']], j`
    @Test void secondSlip() {
        try (var ctx = context(Desk.class)) {
            var counter = ctx.getBean(Counter.class);
            assertEquals("A", counter.print("A"));
            String next = counter.print("B");
            show(next);
            assertEquals("B", next);
        }
    }

    @Test void distinct() {
        try (var ctx = context(Desk.class)) {
            assertNotSame(ctx.getBean("slip"), ctx.getBean("slip"));
        }
    }
`, 'secondSlip');

project('35', j`
@Configuration
@org.springframework.transaction.annotation.EnableTransactionManagement
class Desk {
    @Bean
    org.springframework.transaction.PlatformTransactionManager manager() {
        return new org.springframework.jdbc.datasource.DataSourceTransactionManager(
            new org.springframework.jdbc.datasource.DriverManagerDataSource("jdbc:h2:mem:tx"));
    }
    @Bean Worker worker() { return new Worker(); }
}

class Worker {
    @Transactional
    public boolean batch() { return item(); }

    @Transactional
    public boolean item() {
        return org.springframework.transaction.support.TransactionSynchronizationManager
            .isActualTransactionActive();
    }
}
`, [['@Transactional\n    public boolean batch','public boolean batch']], j`
    @Test void throughBatch() {
        try (var ctx = context(Desk.class)) {
            boolean active = ctx.getBean(Worker.class).batch();
            show("batch=" + active);
            assertTrue(active);
        }
    }

    @Test void directItem() {
        try (var ctx = context(Desk.class)) {
            boolean active = ctx.getBean(Worker.class).item();
            show("item=" + active);
            assertTrue(active);
        }
    }
`, 'throughBatch',{data:true});

project('36', j`
interface Bell { String ring(); }

@org.springframework.boot.autoconfigure.AutoConfiguration
class Desk {
    @Bean @ConditionalOnMissingBean(Bell.class)
    Bell fallback() { return () -> "quiet"; }
}
`, [['@ConditionalOnMissingBean(Bell.class)','']], j`
    final ApplicationContextRunner runner = new ApplicationContextRunner()
        .withConfiguration(org.springframework.boot.autoconfigure.AutoConfigurations.of(Desk.class));

    @Test void custom() {
        runner.withBean("loud", Bell.class, () -> () -> "alert").run(ctx -> {
            show(ctx.getBeansOfType(Bell.class).keySet().toString());
            assertEquals("alert", ctx.getBean(Bell.class).ring());
        });
    }

    @Test void defaultBell() {
        runner.run(ctx -> assertEquals("quiet", ctx.getBean(Bell.class).ring()));
    }
`, 'custom');

project('37', j`
@Configuration
@EnableConfigurationProperties(Rules.class)
class Desk {}

@Validated
@ConfigurationProperties("counter")
record Rules(@Min(1) @Max(14) int days) {}
`, [['@Max(14) ','']], j`
    final ApplicationContextRunner runner = new ApplicationContextRunner()
        .withUserConfiguration(Desk.class);

    @Test void upperBound() {
        runner.withPropertyValues("counter.days=15").run(ctx -> {
            Throwable e = ctx.getStartupFailure();
            if (e != null) {
                while (e.getCause() != null) e = e.getCause();
                show(e.getMessage());
            }
            assertNotNull(e);
        });
    }

    @Test void allowed() {
        runner.withPropertyValues("counter.days=14").run(ctx -> {
            show("days=" + ctx.getBean(Rules.class).days());
            assertEquals(14, ctx.getBean(Rules.class).days());
        });
    }
`, 'upperBound');

export const rules = j`
@Configuration
@EnableConfigurationProperties(Limits.class)
class Desk {
    @Bean Clock clock() { return Clock.systemUTC(); }
    @Bean Counter counter(Clock clock, Limits limits) {
        return new Counter(clock, limits);
    }
}

@ConfigurationProperties("desk")
record Limits(int days) {}

record Counter(Clock clock, Limits limits) {
    LocalDate due(int days) {
        if (days < 1 || days > limits.days()) throw new IllegalArgumentException("days");
        return LocalDate.now(clock).plusDays(days);
    }
}
`;
project('38',rules, [['days > limits.days()', 'days > 7'],['LocalDate.now(clock)','LocalDate.of(2030, 2, 20)']], j`
    final Clock fixed = Clock.fixed(Instant.parse("2030-02-27T12:00:00Z"), ZoneOffset.UTC);

    @Test void calendar() {
        var date = new Counter(fixed, new Limits(3)).due(2);
        show(date.toString());
        assertEquals(LocalDate.of(2030, 3, 1), date);
    }

    @Test void shorterPolicy() {
        var counter = new Counter(fixed, new Limits(2));
        assertThrows(IllegalArgumentException.class, () -> counter.due(3));
    }

    @Test void positive() {
        assertThrows(IllegalArgumentException.class, () -> new Counter(fixed, new Limits(3)).due(0));
    }
`, 'calendar shorterPolicy');

project('m4',rules.replace('record Limits(int','@Validated\nrecord Limits(@Min(1) int'),[['@Min(1) ',''],['return new Counter(clock, limits);','return new Counter(clock, new Limits(7));']],j`
    final ApplicationContextRunner runner = new ApplicationContextRunner()
        .withUserConfiguration(Desk.class);

    @Test void policy() {
        runner.withPropertyValues("desk.days=2").run(ctx -> {
            var counter = ctx.getBean(Counter.class);
            show("limit=" + counter.limits().days());
            assertThrows(IllegalArgumentException.class, () -> counter.due(3));
        });
    }

    @Test void invalid() {
        runner.withPropertyValues("desk.days=0").run(ctx -> assertNotNull(ctx.getStartupFailure()));
    }

    @Test void configured() {
        runner.withPropertyValues("desk.days=9").run(ctx ->
            assertDoesNotThrow(() -> ctx.getBean(Counter.class).due(8)));
    }
`, 'policy invalid configured');
