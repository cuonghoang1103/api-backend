import {project,java as j} from './_du-an.mjs';
import {auth,security,secureTests} from './_p9.mjs';
const clock=j`
class Desk {
    private final Clock clock;
    Desk(Clock clock) { this.clock = clock; }

    boolean active(Instant expiry) {
        return clock.instant().isBefore(expiry);
    }
}
`;
const tests=j`
    final Instant now = Instant.parse("2030-05-01T00:00:00Z");
    final Desk desk = new Desk(Clock.fixed(now, ZoneOffset.UTC));

    @Test void boundary() {
        show("atExpiry=" + desk.active(now));
        assertFalse(desk.active(now));
    }
    @Test void valid() { assertTrue(desk.active(now.plusSeconds(1))); }
    @Test void old() { assertFalse(desk.active(now.minusSeconds(1))); }
`;
project('116',clock,[['clock.instant().isBefore(expiry)','!clock.instant().isAfter(expiry)']],tests,'boundary',
    {mutation:['clock.instant().isBefore(expiry)','clock.instant().plusSeconds(1).isBefore(expiry)']});
project('m12',auth,[['if (!owner.equals(user.getName()))','if (false)']],secureTests+j`
    @Test void secondLookup() throws Exception {
        call("/loans/2","demo",403);
        call("/loans/1","demo",200);
    }
`,'other secondLookup',{dependencies:security,mutation:['!owner.equals(user.getName())','owner.equals(user.getName())']});
