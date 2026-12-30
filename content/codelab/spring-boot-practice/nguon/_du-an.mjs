import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { strict as assert } from 'node:assert';
export const dir = path.dirname(fileURLToPath(import.meta.url));
const pom = fs.readFileSync(path.join(dir,'du-an/pom.xml'),'utf8');
const jpa = `<dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
      <groupId>com.h2database</groupId>
      <artifactId>h2</artifactId>
      <version>2.3.232</version>
      <scope>runtime</scope>
    </dependency>`;
const imports = `package lab;

import java.util.*;
import java.time.*;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Service;
import org.springframework.context.annotation.Scope;
import org.springframework.beans.factory.annotation.*;
import org.springframework.boot.autoconfigure.condition.*;
import org.springframework.boot.context.properties.*;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
`;
const tests = `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import org.springframework.test.web.servlet.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

class DeskTest {
    static void show(String line) {
        System.out.println("OBS " + line);
    }

    static ResultActions log(ResultActions action) throws Exception {
        var response = action.andReturn().getResponse();
        show(response.getStatus() + " " + response.getContentAsString());
        return action;
    }

    static MockMvc mvc(Object controller) {
        return MockMvcBuilders.standaloneSetup(controller).build();
    }

    static AnnotationConfigApplicationContext context(Class<?>... configs) {
        return new AnnotationConfigApplicationContext(configs);
    }
`;
const extra = `import jakarta.persistence.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.WebApplicationType;
`;
const database = `
    static org.springframework.context.ConfigurableApplicationContext db() {
        return new SpringApplicationBuilder(App.class)
            .web(WebApplicationType.NONE)
            .properties("spring.datasource.url=jdbc:h2:mem:desk",
                        "spring.jpa.hibernate.ddl-auto=create-drop",
                        "spring.jpa.show-sql=true",
                        "spring.main.banner-mode=off",
                        "logging.level.root=WARN")
            .run();
    }
`;
export const projects = {};
export function project(key, code, edits, checks, failed, options={}) {
  const {data=false, props='', app='', testEdit, dependencies='', resources={}, mutation} = options;
  const prefix = imports + (data ? extra : '') + '\n';
  const src = 'src/main/java/lab/Desk.java';
  const test = 'src/test/java/lab/DeskTest.java';
  const solved = {
    'pom.xml':pom.replace('<!-- JPA -->',(data ? jpa : '')+dependencies),
    ...resources,
    [src]:prefix+code.trim()+'\n',
    [test]:prefix+tests+(data && app ? database : '')+'\n'+checks.trimEnd()+'\n}\n',
    ...(props ? {'src/main/resources/application.properties':props+'\n'} : {}),
    ...(app ? {'src/main/java/lab/App.java':app.trim()+'\n'} : {})
  };
  const start = {...solved};
  for (const [from,to] of edits) {
    assert.equal(start[src].split(from).length,2,key+' '+from);
    start[src] = start[src].replace(from,()=>to);
  }
  if (testEdit) {
    assert.ok(start[test].includes(testEdit[0]));
    start[test]=start[test].replace(...testEdit);
  }
  projects[key] = {start,solved,failed:failed.split(' '),data,mutation};
}
export const java = String.raw;
