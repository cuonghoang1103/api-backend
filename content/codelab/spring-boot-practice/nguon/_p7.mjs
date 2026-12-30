import {project,java as j} from './_du-an.mjs';
import {app} from './_p4.mjs';

export const data = j`
@Entity
class Device {
    @Id String code;
    @Version long revision;
    boolean available = true;
    protected Device() {}
    Device(String code) { this.code = code; }
    String label() { return code; }
}

@Entity
class Loan {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    Device device;
    protected Loan() {}
    Loan(Device device) { this.device = device; }
}

interface Devices extends JpaRepository<Device,String> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select d from Device d where d.code = :code")
    Optional<Device> locked(@Param("code") String code);
}
interface Loans extends JpaRepository<Loan,Long> {
    @Query("select l from Loan l join fetch l.device order by l.id")
    List<Loan> page(Pageable page);
}
@Service
class Desk {
    private final Devices devices;
    private final Loans loans;
    Desk(Devices devices, Loans loans) {
        this.devices = devices;
        this.loans = loans;
    }

    @Transactional
    public void issue(String code) {
        var device = devices.locked(code).orElseThrow();
        if (!device.available) throw new IllegalStateException("busy");
        device.available = false;
        loans.save(new Loan(device));
    }

    @Transactional(readOnly = true)
    public List<String> labels(int size) {
        return loans.page(PageRequest.of(0,size)).stream()
            .map(l -> l.device.label()).toList();
    }
}
`;
const checks = j`
    @Test void page() {
        try (var ctx = db()) {
            var devices = ctx.getBean(Devices.class);
            var loans = ctx.getBean(Loans.class);
            for (String code : List.of("Mic","Lens","Tripod")) {
                loans.save(new Loan(devices.save(new Device(code))));
            }
            var stats = ctx.getBean(EntityManagerFactory.class)
                .unwrap(org.hibernate.SessionFactory.class).getStatistics();
            stats.setStatisticsEnabled(true);
            stats.clear();
            var labels = ctx.getBean(Desk.class).labels(2);
            show(labels + " queries=" + stats.getPrepareStatementCount());
            assertEquals(List.of("Mic","Lens"), labels);
            assertEquals(1,stats.getPrepareStatementCount());
        }
    }

    @Test void occupied() {
        try (var ctx = db()) {
            var devices = ctx.getBean(Devices.class);
            devices.save(new Device("Mic"));
            var desk = ctx.getBean(Desk.class);
            desk.issue("Mic");
            assertThrows(IllegalStateException.class, () -> desk.issue("Mic"));
            show("loans=" + ctx.getBean(Loans.class).count());
            assertEquals(1,ctx.getBean(Loans.class).count());
        }
    }
`;
project('76',data,[['join fetch','join']],checks,'page',
    {app,data:true,mutation:['PageRequest.of(0,size)','PageRequest.of(0,size + 1)']});
project('m8',data,[['@Lock(LockModeType.PESSIMISTIC_WRITE)','@Lock(LockModeType.NONE)']],checks+j`
    @Test void lockMode() {
        try (var ctx = db()) {
            var devices = ctx.getBean(Devices.class);
            devices.save(new Device("Mic"));
            var tx = new org.springframework.transaction.support.TransactionTemplate(
                ctx.getBean(org.springframework.transaction.PlatformTransactionManager.class));
            tx.executeWithoutResult(status -> {
                var em = org.springframework.orm.jpa.EntityManagerFactoryUtils
                    .getTransactionalEntityManager(ctx.getBean(EntityManagerFactory.class));
                var device = devices.locked("Mic").orElseThrow();
                show("mode=" + em.getLockMode(device));
                assertEquals(LockModeType.PESSIMISTIC_WRITE, em.getLockMode(device));
            });
            assertEquals(1,ctx.getBean(Devices.class).count());
        }
    }
`,'lockMode',{app,data:true,mutation:['LockModeType.PESSIMISTIC_WRITE','LockModeType.PESSIMISTIC_READ']});
