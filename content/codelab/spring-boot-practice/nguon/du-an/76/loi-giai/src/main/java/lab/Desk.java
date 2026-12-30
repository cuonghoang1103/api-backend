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
