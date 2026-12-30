import { spawnSync } from 'node:child_process';
import { strict as assert } from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { dir, projects, project, java as j } from './_du-an.mjs';
import { app } from './_p4.mjs';

// Thí nghiệm độc lập cho ghi chú về bài 6.1, không đưa vào bài của học viên.
project('probe',j`
@Entity
class Probe {
    @Id Long id;
    @Column(nullable=false, unique=true, length=20)
    String code;
    ${process.argv.includes("--public") ? "public" : "protected"} Probe() {}
}
`,[],j`
    @Test void schema() throws Exception {
        String url = "jdbc:h2:mem:probe";
        try (var c = java.sql.DriverManager.getConnection(url,"sa","");
             var s = c.createStatement()) {
            s.execute("create table probe(id bigint primary key, code varchar(80))");
            s.execute("insert into probe values (1,null),(2,'A'),(3,'A')");
            try (var ctx = new SpringApplicationBuilder(App.class)
                    .web(WebApplicationType.NONE)
                    .properties("spring.datasource.url=" + url,
                                "spring.jpa.hibernate.ddl-auto=validate")
                    .run()) {
                show("validate=OK");
                var jdbc = ctx.getBean(org.springframework.jdbc.core.JdbcTemplate.class);
                show(jdbc.queryForList("select character_maximum_length, is_nullable from information_schema.columns where table_name='PROBE' and column_name='CODE'").toString());
                show(jdbc.queryForList("select id,code from probe order by id").toString());
            }
        }
    }
`,'',{data:true,app});
const root=path.resolve(dir,'../../../..');
const work=fs.mkdtempSync(path.join(dir,'_probe-'));
try {
  for(const [name,code] of Object.entries(projects.probe.solved)) {
    const file=path.join(work,name);
    fs.mkdirSync(path.dirname(file),{recursive:true});
    fs.writeFileSync(file,code);
  }
  const home=spawnSync('java',['-XshowSettings:properties','-version'],{encoding:'utf8'}).stderr.match(/java.home = (.*)/)[1];
  const result=spawnSync('mvn',['-o','-s','.m2-offline/settings-trong.xml','-Dmaven.repo.local='+root+'/.m2-offline/repository','-f',work+'/pom.xml','test'],{cwd:root,encoding:'utf8',env:{...process.env,JAVA_HOME:home,TMPDIR:work}});
  assert.equal(result.status,0,result.stdout.split("\n").filter(line=>line.includes("Caused by:")||line.includes("Exception:")).slice(0,6).join("\n"));
  const lines=result.stdout.split('\n').filter(x=>x.startsWith('OBS '));
  assert.equal(lines.length,3);
  console.log(lines.join('\n'));
} finally { fs.rmSync(work,{recursive:true,force:true}); }
