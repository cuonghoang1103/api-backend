import {project,java as j} from './_du-an.mjs';
const dependencies='<dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-flyway</artifactId></dependency>';
const resources={
  'src/main/resources/db/migration/V1__loans.sql':"CREATE TABLE loan(id int primary key, device varchar(20));\nINSERT INTO loan VALUES (1,'Mic'),(2,'Lens');\n",
  'src/main/resources/db/migration/V2__status.sql':"ALTER TABLE loan ADD COLUMN state varchar(10);\nUPDATE loan SET state='OPEN';\nALTER TABLE loan ALTER COLUMN state SET NOT NULL;\n"
};
const code=j`
class Desk {
    static org.springframework.jdbc.core.JdbcTemplate migrate(String url) {
        var flyway = org.flywaydb.core.Flyway.configure()
            .dataSource(url,"sa","").load();
        flyway.migrate();
        return new org.springframework.jdbc.core.JdbcTemplate(
            new org.springframework.jdbc.datasource.DriverManagerDataSource(url,"sa",""));
    }

    static void add(org.springframework.jdbc.core.JdbcTemplate jdbc, int id, String label) {
        jdbc.update("insert into loan(id,device,state) values(?,?,'OPEN')", id, label);
    }
}
`;
const check=j`
    @Test void legacy() {
        var db = Desk.migrate("jdbc:h2:mem:legacy;DB_CLOSE_DELAY=-1");
        var states = db.queryForList("select state from loan order by id", String.class);
        show(states.toString());
        assertEquals(List.of("OPEN","OPEN"),states);
    }

    @Test void newLoan() {
        var db = Desk.migrate("jdbc:h2:mem:newloan;DB_CLOSE_DELAY=-1");
        Desk.add(db,3,"Mic");
        assertEquals("OPEN",db.queryForObject("select state from loan where id=3",String.class));
    }
`;
project('85',code,[['.load();','.target("1").load();']],check,'legacy newLoan',
    {data:true,dependencies,resources,mutation:['flyway.migrate();','flyway.validate();']});
project('m9',code,[["values(?,?,'OPEN')","values(?,?,'OLD')"]],check,'newLoan',
    {data:true,dependencies,resources,mutation:["values(?,?,'OPEN')","values(?,?,'CLOSED')"]});
