import { project, java as j } from './_du-an.mjs';
import { app } from './_p4.mjs';
import { checked } from './_p5.mjs';

const opts = {app,data:true};
const device = j`
@Entity
class Device {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    Long id;
    String label;
    protected Device() {}
    Device(String label) { this.label = label; }
}

interface Devices extends JpaRepository<Device,Long> {
    List<Device> findByLabel(String label);
}
`;
project('61',device.replace('List<Device> findByLabel(String label);','List<Device> findByLabel(String label);\n    List<Device> findByLabelContaining(String label);\n    default List<Device> search(String label) { return findByLabel(label); }'),[['return findByLabel(label);','return findByLabelContaining(label);']],j`
    @Test void exact() {
        try (var ctx = db()) {
            var repo = ctx.getBean(Devices.class);
            repo.saveAll(List.of(new Device("Mic"), new Device("Mic2")));
            int found = repo.search("Mic").size();
            show("matches=" + found);
            assertEquals(1, found);
        }
    }

    @Test void generated() {
        try (var ctx = db()) {
            var device = ctx.getBean(Devices.class).save(new Device("Mic"));
            assertNotNull(device.id);
        }
    }
`,'exact',opts);

project('62',device+j`
@Service
class Desk {
    @PersistenceContext EntityManager em;
    @Transactional
    public void rename(long id, String label) {
        var item = em.find(Device.class, id);
        item.label = label;
    }
}
`,[['item.label = label;', 'em.detach(item);\n        item.label = label;']],j`
    @Test void stored() {
        try (var ctx = db()) {
            var repo = ctx.getBean(Devices.class);
            long id = repo.save(new Device("Mic")).id;
            ctx.getBean(Desk.class).rename(id, "Mic2");
            var label = repo.findById(id).orElseThrow().label;
            show(label);
            assertEquals("Mic2", label);
        }
    }

    @Test void absent() {
        try (var ctx = db()) {
            assertTrue(ctx.getBean(Devices.class).findById(9L).isEmpty());
        }
    }
`,'stored',opts);

const loan = device+j`
@Entity
class Loan {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    Long id;
    @ManyToOne(fetch=FetchType.LAZY, optional=false)
    Device device;
    protected Loan() {}
    Loan(Device device) { this.device = device; }
}

interface Loans extends JpaRepository<Loan,Long> {
    @Query("select l from Loan l join fetch l.device order by l.id")
    List<Loan> list();
}

@Service
class Desk {
    private final Loans loans;
    Desk(Loans loans) { this.loans = loans; }

    @Transactional(readOnly=true)
    public List<String> labels() {
        return loans.list().stream().map(l -> l.device.label()).toList();
    }
}
`;
const linked = loan.replace('protected Device() {}','String label() { return label; }\n    protected Device() {}');
project('63',linked,[['join fetch','join']],j`
    @Test void queryBudget() {
        try (var ctx = db()) {
            var devices = ctx.getBean(Devices.class);
            var loans = ctx.getBean(Loans.class);
            for (String name : List.of("Mic","Lens","Tripod")) {
                loans.save(new Loan(devices.save(new Device(name))));
            }
            var stats = ctx.getBean(EntityManagerFactory.class)
                .unwrap(org.hibernate.SessionFactory.class).getStatistics();
            stats.setStatisticsEnabled(true);
            stats.clear();
            var labels = ctx.getBean(Desk.class).labels();
            show(labels + " statements=" + stats.getPrepareStatementCount());
            assertEquals(List.of("Mic","Lens","Tripod"), labels);
            assertEquals(1, stats.getPrepareStatementCount());
        }
    }

    @Test void noLoans() {
        try (var ctx = db()) {
            assertTrue(ctx.getBean(Desk.class).labels().isEmpty());
        }
    }
`,'queryBudget',opts);

project('64',device+j`
interface Search extends JpaRepository<Device,Long> {
    @Query("select d.label from Device d where d.label like :pattern order by d.label, d.id")
    Slice<String> labels(@Param("pattern") String pattern, Pageable page);
}
`,[['where d.label like :pattern','where d.label = :pattern']],j`
    @Test void prefix() {
        try (var ctx = db()) {
            var repo = ctx.getBean(Search.class);
            repo.saveAll(List.of(new Device("Mic2"),new Device("Mic1"),new Device("Lens")));
            var slice = repo.labels("Mic%",PageRequest.of(0,1));
            show(slice.getContent() + " next=" + slice.hasNext());
            assertEquals(List.of("Mic1"),slice.getContent());
            assertTrue(slice.hasNext());
        }
    }

    @Test void noMatch() {
        try (var ctx = db()) {
            assertFalse(ctx.getBean(Search.class).labels("Z%",PageRequest.of(0,2)).hasNext());
        }
    }
`,'prefix',opts);

const batch = device+j`
@Service
class Desk {
    private final Devices devices;
    Desk(Devices devices) { this.devices = devices; }

    @Transactional(rollbackFor=java.io.IOException.class)
    public void receive(List<String> labels) throws java.io.IOException {
        for (String label : labels) {
            if (label.isBlank()) throw new java.io.IOException("empty");
            devices.save(new Device(label));
        }
    }
}
`;
const batchTests = j`
    @Test void partial() {
        try (var ctx = db()) {
            var desk = ctx.getBean(Desk.class);
            assertThrows(java.io.IOException.class, () -> desk.receive(List.of("Mic","")));
            long count = ctx.getBean(Devices.class).count();
            show("remaining=" + count);
            assertEquals(0,count);
        }
    }

    @Test void complete() throws Exception {
        try (var ctx = db()) {
            ctx.getBean(Desk.class).receive(List.of("Mic","Lens"));
            assertEquals(2,ctx.getBean(Devices.class).count());
        }
    }
`;
project('65',batch,[['@Transactional(rollbackFor=java.io.IOException.class)','@Transactional']],batchTests,'partial',opts);

const persisted = j`
@Entity
class Device {
    @Id String code;
    boolean available = true;
    protected Device() {}
    Device(String code) { this.code = code; }
    String code() { return code; }
}

@Entity
class Loan {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    Long id;
    @ManyToOne(optional=false, fetch=FetchType.LAZY)
    Device device;
    int days;
    protected Loan() {}
    Loan(Device device, int days) {
        this.device = device;
        this.days = days;
    }
}

interface Devices extends JpaRepository<Device,String> {}
interface Loans extends JpaRepository<Loan,Long> {}

record Form(@NotBlank String device, @Min(1) @Max(14) int days) {}
record Ticket(long id, String device, int days) {}

@Service
class Counter {
    private final Devices devices;
    private final Loans loans;
    Counter(Devices devices, Loans loans) {
        this.devices = devices;
        this.loans = loans;
    }

    @Transactional(readOnly=true)
    public Optional<Ticket> find(long id) {
        return loans.findById(id).map(l -> new Ticket(l.id, l.device.code(), l.days));
    }

    @Transactional
    public Ticket issue(Form form) {
        var device = devices.findById(form.device()).orElseThrow();
        if (!device.available) throw new IllegalStateException("busy");
        device.available = false;
        var loan = loans.save(new Loan(device, form.days()));
        return new Ticket(loan.id, device.code, loan.days);
    }
}

@RestController
class Desk {
    private final Counter counter;
    Desk(Counter counter) { this.counter = counter; }

    @PostMapping("/loans")
    ResponseEntity<Ticket> issue(@Valid @RequestBody Form form) {
        Ticket ticket = counter.issue(form);
        return ResponseEntity.created(java.net.URI.create("/loans/" + ticket.id())).body(ticket);
    }

    @GetMapping("/loans/{id}")
    ResponseEntity<Ticket> read(@PathVariable long id) {
        return ResponseEntity.of(counter.find(id));
    }

    @ExceptionHandler(IllegalStateException.class)
    ProblemDetail busy() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,"busy");
    }
}
` + checked.slice(checked.indexOf('@RestControllerAdvice'));
const persistedTests = j`
    @Test void issued() throws Exception {
        try (var ctx = db()) {
            var devices = ctx.getBean(Devices.class);
            devices.save(new Device("Mic"));
            var client = mvc(ctx.getBean(Desk.class));
            var payload = "{\"device\":\"Mic\",\"days\":2}";
            log(client.perform(post("/loans").contentType("application/json").content(payload)))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.device").value("Mic"));
            log(client.perform(get("/loans/1"))).andExpect(status().isOk())
                .andExpect(jsonPath("$.device").value("Mic"))
                .andExpect(jsonPath("$.days").value(2));
            assertFalse(devices.findById("Mic").orElseThrow().available);
            assertEquals(1,ctx.getBean(Loans.class).count());
        }
    }

    @Test void duplicate() throws Exception {
        try (var ctx = db()) {
            ctx.getBean(Devices.class).save(new Device("Mic"));
            var client = mvc(ctx.getBean(Desk.class));
            var body = "{\"device\":\"Mic\",\"days\":2}";
            client.perform(post("/loans").contentType("application/json").content(body));
            log(client.perform(post("/loans").contentType("application/json").content(body)))
                .andExpect(status().isConflict());
            assertEquals(1,ctx.getBean(Loans.class).count());
        }
    }

    @Test void invalid() throws Exception {
        try (var ctx = db()) {
            var client = MockMvcBuilders.standaloneSetup(ctx.getBean(Desk.class))
                .setControllerAdvice(ctx.getBean(Errors.class)).build();
            log(client.perform(post("/loans").contentType("application/json")
                .content("{\"device\":\"Mic\",\"days\":0}"))).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.days").value("Min"));
            assertEquals(0,ctx.getBean(Loans.class).count());
        }
    }
`;
project('66',persisted,[['device.available = false;', '// missing state change']],persistedTests,'issued duplicate',opts);
project('m7',persisted,[['@Transactional\n    public Ticket','public Ticket']],persistedTests,'issued duplicate',opts);
