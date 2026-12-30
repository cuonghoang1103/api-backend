package lab;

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
import jakarta.persistence.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.WebApplicationType;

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

interface Search extends JpaRepository<Device,Long> {
    @Query("select d.label from Device d where d.label like :pattern order by d.label, d.id")
    Slice<String> labels(@Param("pattern") String pattern, Pageable page);
}
