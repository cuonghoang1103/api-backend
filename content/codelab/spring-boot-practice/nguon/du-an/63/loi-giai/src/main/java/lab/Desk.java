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
    String label() { return label; }
    protected Device() {}
    Device(String label) { this.label = label; }
}

interface Devices extends JpaRepository<Device,Long> {
    List<Device> findByLabel(String label);
}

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
