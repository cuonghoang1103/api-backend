import {project,java as j} from './_du-an.mjs';

// The counter uses a bound owner value and exposes only the count.
const sql=j`
class Desk {
    int count(org.springframework.jdbc.core.JdbcTemplate db, String owner) {
        return db.queryForObject("select count(*) from loan where owner = ?", Integer.class, owner);
    }
}
`;
const rows=j`
    int count(String name) {
        var ds = new org.springframework.jdbc.datasource.DriverManagerDataSource(
            "jdbc:h2:mem:" + UUID.randomUUID() + ";DB_CLOSE_DELAY=-1", "sa", "");
        var db = new org.springframework.jdbc.core.JdbcTemplate(ds);
        db.execute("create table loan(owner varchar(30))");
        db.update("insert into loan values (?), (?), (?)", "U1", "U2", "U1");
        int result = new Desk().count(db, name);
        show(name + "=" + result);
        return result;
    }
    @Test void mine() { assertEquals(2, count("U1")); }
    @Test void empty() { assertEquals(0, count("U3")); }
    @Test void other() { assertEquals(1, count("U2")); }
`;
project('106',sql,[['where owner = ?", Integer.class, owner','", Integer.class']],rows,'mine empty other',
    {data:true,mutation:['owner = ?', 'owner <> ?']});

const api=j`
@RestController
class Desk {
    @GetMapping("/loans/{id}")
    ResponseEntity<String> read(@PathVariable int id, java.security.Principal caller) {
        if (id != 1) return ResponseEntity.notFound().build();
        if (!"U1".equals(caller.getName())) return ResponseEntity.notFound().build();
        return ResponseEntity.ok("Mic");
    }
}
`;
const access=j`
    void read(int id, String user, int status) throws Exception {
        log(mvc(new Desk()).perform(get("/loans/{id}",id).principal(() -> user)))
            .andExpect(status().is(status));
    }
    @Test void mine() throws Exception { read(1,"U1",200); }
    @Test void foreign() throws Exception { read(1,"U2",404); }
    @Test void missing() throws Exception { read(2,"U1",404); }
`;
project('m11',api,[['!"U1".equals(caller.getName())','false']],access,'foreign',
    {mutation:['id != 1','id < 1']});

const listing=j`
@RestController
class Desk {
    record Loan(int id, int due) {}

    @GetMapping("/loans")
    List<Integer> page(@RequestParam int after) {
        return List.of(new Loan(8,4), new Loan(7,4), new Loan(2,5)).stream()
            .sorted(Comparator.comparingInt(Loan::due).thenComparingInt(Loan::id))
            .skip(after).limit(2).map(Loan::id).toList();
    }
}
`;
const paging=j`
    void page(int after, String result) throws Exception {
        log(mvc(new Desk()).perform(get("/loans").param("after", "" + after)))
            .andExpect(status().isOk()).andExpect(content().string(result));
    }
    @Test void first() throws Exception { page(0,"[7,8]"); }
    @Test void next() throws Exception { page(2,"[2]"); }
    @Test void end() throws Exception { page(3,"[]"); }
`;
project('125',listing,[['.thenComparingInt(Loan::id)','']],paging,'first',
    {mutation:['Loan::id))','Loan::id).reversed())']});

const errors=j`
@RestController
class Desk {
    record Failure(String code, String field) {}

    @GetMapping("/loans")
    ResponseEntity<?> page(@RequestParam int size) {
        if (size < 1 || size > 20) {
            return ResponseEntity.badRequest().body(new Failure("RANGE", "size"));
        }
        return ResponseEntity.ok(List.of(7, 8).stream().limit(size).toList());
    }
}
`;
const contract=j`
    void request(int size, int status, String body) throws Exception {
        log(mvc(new Desk()).perform(get("/loans").param("size","" + size)))
            .andExpect(status().is(status)).andExpect(content().string(body));
    }
    final String error = "{\"code\":\"RANGE\",\"field\":\"size\"}";
    @Test void zero() throws Exception { request(0,400,error); }
    @Test void tooLarge() throws Exception { request(21,400,error); }
    @Test void upper() throws Exception { request(20,200,"[7,8]"); }
    @Test void one() throws Exception { request(1,200,"[7]"); }
`;
project('m13',errors,[['new Failure("RANGE", "size")','"Invalid"']],contract,'zero tooLarge',
    {mutation:['size > 20','size >= 20']});

const cached=j`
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

    @org.springframework.cache.annotation.CacheEvict("gear")
    public void rename(String id, String name) {
        labels.put(id, name);
    }
}
`;
const cacheReads=j`
    @Test void repeat() {
        try (var ctx = context(Desk.class)) {
            var desk = ctx.getBean(Desk.class);
            assertEquals("Mic", desk.label("M"));
            assertEquals("Mic", desk.label("M"));
            show("reads=" + desk.readCount());
            assertEquals(1, desk.readCount());
        }
    }
    @Test void separate() {
        try (var ctx = context(Desk.class)) {
            var desk = ctx.getBean(Desk.class);
            assertEquals("Mic", desk.label("M"));
            assertEquals("Lens", desk.label("L"));
            show("reads=" + desk.readCount());
            assertEquals(2, desk.readCount());
        }
    }
`;
project('134',cached,[['@org.springframework.cache.annotation.Cacheable("gear")','']],cacheReads,'repeat',
    {mutation:['Cacheable("gear")','Cacheable(value="gear", key="1")']});
const evict=cached.replace('CacheEvict("gear")','CacheEvict(value="gear", key="#p0")');
project('m14',evict,[['key="#p0"','key="#p1"']],cacheReads+j`
    @Test void changed() {
        try (var ctx = context(Desk.class)) {
            var desk = ctx.getBean(Desk.class);
            desk.label("M");
            desk.label("L");
            desk.rename("M","Studio");
            var label = desk.label("M");
            desk.label("L");
            show(label + " reads=" + desk.readCount());
            assertEquals("Studio",label);
            assertEquals(3,desk.readCount());
        }
    }
`,'changed',{mutation:['key="#p0"','allEntries=true']});

const event=j`
@Configuration
@org.springframework.transaction.annotation.EnableTransactionManagement
class Desk {
    record Issued(String id) {}
    private final Set<String> sent = new LinkedHashSet<>();

    @org.springframework.transaction.event.TransactionalEventListener(
        phase = org.springframework.transaction.event.TransactionPhase.AFTER_COMMIT)
    public void notify(Issued event) {
        sent.add(event.id());
    }

    List<String> receipts() { return List.copyOf(sent); }
}
`;
const delivery=j`
    void publish(boolean rollback, List<String> expected) {
        try (var ctx = context(Desk.class)) {
            var source = new org.springframework.jdbc.datasource.DriverManagerDataSource(
                "jdbc:h2:mem:receipts", "sa", "");
            var manager = new org.springframework.jdbc.datasource.DataSourceTransactionManager(source);
            var tx = new org.springframework.transaction.support.TransactionTemplate(manager);
            tx.executeWithoutResult(status -> {
                ctx.publishEvent(new Desk.Issued("M"));
                if (rollback) status.setRollbackOnly();
            });
            var receipts = ctx.getBean(Desk.class).receipts();
            show("rollback=" + rollback + " receipts=" + receipts);
            assertEquals(expected, receipts);
        }
    }

    @Test void saved() { publish(false, List.of("M")); }
    @Test void cancelled() { publish(true, List.of()); }
`;
project('146',event,[['AFTER_COMMIT','AFTER_COMPLETION']],delivery,'cancelled',
    {data:true,mutation:['AFTER_COMMIT','AFTER_ROLLBACK']});

const inbox=j`
class Desk {
    private final Set<String> processed = new HashSet<>();
    private final List<String> receipts = new ArrayList<>();

    void receive(String eventId, String device) {
        if (processed.add(eventId)) receipts.add(device);
    }

    List<String> receipts() { return List.copyOf(receipts); }
}
`;
const replay=j`
    @Test void duplicate() {
        var desk = new Desk();
        desk.receive("E1","M");
        desk.receive("E1","M");
        show(desk.receipts().toString());
        assertEquals(List.of("M"),desk.receipts());
    }

    @Test void distinct() {
        var desk = new Desk();
        desk.receive("E1","M");
        desk.receive("E2","M");
        show(desk.receipts().toString());
        assertEquals(List.of("M","M"),desk.receipts());
    }
`;
project('m15',inbox,[['if (processed.add(eventId)) ', '']],replay,'duplicate',
    {mutation:['processed.add(eventId)','processed.add(device)']});
