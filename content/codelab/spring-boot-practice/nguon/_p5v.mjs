import {project,java as j} from './_du-an.mjs';

const monitoring = `
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-actuator</artifactId>
    </dependency>
    <dependency>
      <groupId>io.micrometer</groupId>
      <artifactId>micrometer-registry-prometheus</artifactId>
    </dependency>`;
const desk = j`
@Component
class Desk implements org.springframework.boot.health.contributor.HealthIndicator {
    private final io.micrometer.core.instrument.MeterRegistry registry;
    private boolean available = true;

    Desk(io.micrometer.core.instrument.MeterRegistry registry) {
        this.registry = registry;
    }

    void check(boolean reachable) {
        available = reachable;
        registry.counter("desk.checks", "result", reachable ? "ok" : "failed").increment();
    }

    @Override public org.springframework.boot.health.contributor.Health health() {
        var status = available
            ? org.springframework.boot.health.contributor.Health.up()
            : org.springframework.boot.health.contributor.Health.down();
        return status.build();
    }
}
`.replace('@Component','@org.springframework.stereotype.Component');
const checks = j`
    final io.micrometer.prometheusmetrics.PrometheusMeterRegistry registry =
        new io.micrometer.prometheusmetrics.PrometheusMeterRegistry(
            io.micrometer.prometheusmetrics.PrometheusConfig.DEFAULT);
    final Desk desk = new Desk(registry);

    @Test void outage() {
        desk.check(false);
        show(desk.health().getStatus().getCode());
        assertEquals("DOWN",desk.health().getStatus().getCode());
    }

    @Test void recovery() {
        desk.check(false);
        desk.check(true);
        show("recovered=" + desk.health().getStatus().getCode());
        assertEquals("UP",desk.health().getStatus().getCode());
    }

    @Test void counters() {
        desk.check(false);
        desk.check(true);
        desk.check(true);
        var lines = registry.scrape().lines().filter(l -> l.startsWith("desk_checks_total")).sorted().toList();
        lines.forEach(DeskTest::show);
        assertEquals(2,registry.get("desk.checks").tag("result","ok").counter().count());
        assertEquals(1,registry.get("desk.checks").tag("result","failed").counter().count());
    }
`;
project('154',desk,[['var status = available','var status = true'],
    ['reachable ? "ok" : "failed"','"ok"']],checks,'outage counters',
    {dependencies:monitoring,mutation:['reachable ? "ok" : "failed"','reachable ? "failed" : "ok"']});

const pool = j`
class Desk {
    int count(javax.sql.DataSource source) throws java.sql.SQLException {
        try (var connection = source.getConnection();
             var query = connection.prepareStatement("select count(*) from loan");
             var result = query.executeQuery()) {
            result.next();
            return result.getInt(1);
        }
    }
}
`;
const poolTests = j`
    com.zaxxer.hikari.HikariDataSource pool() throws java.sql.SQLException {
        var cfg = new com.zaxxer.hikari.HikariConfig();
        cfg.setJdbcUrl("jdbc:h2:mem:" + UUID.randomUUID());
        cfg.setMaximumPoolSize(1);
        cfg.setConnectionTimeout(300);
        var source = new com.zaxxer.hikari.HikariDataSource(cfg);
        try (var c = source.getConnection(); var statement = c.createStatement()) {
            statement.execute("create table loan(id int)");
            statement.execute("insert into loan values (1),(2)");
        }
        return source;
    }

    @Test void once() throws Exception {
        try (var source = pool()) {
            int result = new Desk().count(source);
            show("loans=" + result);
            assertEquals(2, result);
        }
    }

    @Test void twice() throws Exception {
        try (var source = pool()) {
            var desk = new Desk();
            show("first=" + desk.count(source));
            try {
                show("second=" + desk.count(source));
            } catch (java.sql.SQLTransientConnectionException e) {
                show(e.toString());
                for (var frame : e.getStackTrace()) {
                    if (frame.getClassName().equals("lab.Desk")) show("at " + frame);
                }
                throw e;
            }
            assertEquals(0, source.getHikariPoolMXBean().getActiveConnections());
        }
    }

    @Test void empty() throws Exception {
        try (var source = pool()) {
            try (var c = source.getConnection(); var stmt = c.createStatement()) {
                stmt.execute("delete from loan");
            }
            int result = new Desk().count(source);
            show("empty=" + result);
            assertEquals(0,result);
        }
    }
`;
project('165',pool,[['try (var connection = source.getConnection();','var connection = source.getConnection();\n        try (']],
    poolTests,'twice',{data:true,mutation:['return result.getInt(1);','return Math.max(1, result.getInt(1));']});
