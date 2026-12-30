import { project, java as j } from './_du-an.mjs';
import { api, app, issue } from './_p4.mjs';

project('51',j`
record Item(@NotBlank String code) {}
record Pack(@Valid Item item) {}

@RestController
class Desk {
    @PostMapping("/packs")
    String pack(@Valid @RequestBody Pack pack) { return "ok"; }
}
`,[['@Valid Item','Item']],j`
    @Test void nested() throws Exception {
        log(mvc(new Desk()).perform(post("/packs").contentType("application/json")
                .content("{\"item\":{\"code\":\" \"}}"))).andExpect(status().isBadRequest());
    }

    @Test void good() throws Exception {
        log(mvc(new Desk()).perform(post("/packs").contentType("application/json")
                .content("{\"item\":{\"code\":\"A\"}}"))).andExpect(status().isOk());
    }
`,'nested');

project('52',j`
@RestController
class Desk {
    @GetMapping("/labels/{id}")
    String get(@PathVariable int id) {
        if (id == 1) return "A";
        throw new NoSuchElementException("missing label");
    }
}

@RestControllerAdvice
class Errors {
    @ExceptionHandler(NoSuchElementException.class)
    ProblemDetail missing(NoSuchElementException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
    }
}
`,[['HttpStatus.NOT_FOUND','HttpStatus.BAD_REQUEST']],j`
    final MockMvc client = MockMvcBuilders.standaloneSetup(new Desk())
        .setControllerAdvice(new Errors()).build();

    @Test void details() throws Exception {
        log(client.perform(get("/labels/2"))).andExpect(status().isNotFound())
            .andExpect(content().contentType("application/problem+json"))
            .andExpect(jsonPath("$.instance").value("/labels/2"));
    }

    @Test void normal() throws Exception {
        log(client.perform(get("/labels/1"))).andExpect(status().isOk());
    }
`,'details');

project('53',j`
record Window(int start, int end) {
    @jakarta.validation.constraints.AssertTrue
    public boolean isOrdered() { return end > start; }
}

@RestController
class Desk {
    @PostMapping("/shifts")
    String save(@Valid @RequestBody Window w) { return "ok"; }
}
`,[['end > start','end >= start']],j`
    ResultActions send(int end) throws Exception {
        return log(mvc(new Desk()).perform(post("/shifts").contentType("application/json")
            .content("{\"start\":8,\"end\":" + end + "}")));
    }

    @Test void empty() throws Exception { send(8).andExpect(status().isBadRequest()); }
    @Test void later() throws Exception { send(9).andExpect(status().isOk()); }
    @Test void reversed() throws Exception { send(7).andExpect(status().isBadRequest()); }
`,'empty');

project('54',j`
interface Create {}
record Form(@NotBlank(groups=Create.class) String name, @Min(1) int days) {}

@RestController
class Desk {
    @PostMapping("/passes")
    String create(@Validated({Create.class, jakarta.validation.groups.Default.class})
                  @RequestBody Form form) { return "ok"; }
}
`,[['{Create.class, jakarta.validation.groups.Default.class}','Create.class']],j`
    ResultActions send(String text) throws Exception {
        return log(mvc(new Desk()).perform(post("/passes").contentType("application/json")
            .content(text)));
    }

    @Test void zero() throws Exception {
        send("{\"name\":\"B\",\"days\":0}").andExpect(status().isBadRequest());
    }
    @Test void blank() throws Exception {
        send("{\"name\":\"\",\"days\":1}").andExpect(status().isBadRequest());
    }
    @Test void valid() throws Exception {
        send("{\"name\":\"B\",\"days\":1}").andExpect(status().isOk());
    }
`,'zero');

export const checked = api.replace('Form(String device, int days)','Form(@NotBlank String device, @Min(1) @Max(14) int days)')
    .replace('@RequestBody Form','@Valid @RequestBody Form')+j`
@RestControllerAdvice
class Errors {
    @ExceptionHandler(org.springframework.web.bind.MethodArgumentNotValidException.class)
    ProblemDetail invalid(org.springframework.web.bind.MethodArgumentNotValidException ex) {
        var problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Invalid loan");
        var fields = new TreeMap<String,String>();
        for (var error : ex.getBindingResult().getFieldErrors()) {
            fields.put(error.getField(), error.getCode());
        }
        problem.setProperty("errors", fields);
        return problem;
    }
}
`;
const validation = issue.replace('mvc(desk)','MockMvcBuilders.standaloneSetup(desk)\n        .setControllerAdvice(new Errors()).build()')+j`
    @Test void fields() throws Exception {
        log(client.perform(post("/loans").contentType("application/json")
                .content("{\"device\":\"\",\"days\":0}")))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errors.device").value("NotBlank"))
            .andExpect(jsonPath("$.errors.days").value("Min"));
    }
    @Test void limit() throws Exception {
        log(client.perform(post("/loans").contentType("application/json")
                .content("{\"device\":\"Mic\",\"days\":15}")))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.days").value("Max"));
    }
`;
const opts = {app,props:'server.address=127.0.0.1\nserver.port=8090\ndesk.days=14'};
project('55',checked,[['@Valid @RequestBody','@RequestBody']],validation,'fields limit',opts);
project('m6',checked,[['fields.put(error.getField(), error.getCode());','fields.put(error.getField(), error.getCode());\n            break;']],validation,'fields',opts);

project('57',j`
@RestController
class Desk {
    @PostMapping("/photo")
    ResponseEntity<String> upload(@RequestParam("file") org.springframework.web.multipart.MultipartFile file,
            @RequestParam(defaultValue="false") boolean full)
            throws java.io.IOException {
        if (file.isEmpty()) return ResponseEntity.badRequest().build();
        if (file.getSize() > 1024) return ResponseEntity.status(413).build();
        try (var stream = file.getInputStream()) {
            byte[] prefix = stream.readNBytes(8);
            byte[] png = {(byte)137,80,78,71,13,10,26,10};
            if (!Arrays.equals(prefix, png)) return ResponseEntity.status(415).build();
        }
        if (full) {
            try (var stream = file.getInputStream()) {
                var image = javax.imageio.ImageIO.read(stream);
                if (image == null) return ResponseEntity.status(415).build();
            } catch (javax.imageio.IIOException damaged) {
                return ResponseEntity.status(415).build();
            }
            return ResponseEntity.ok("decoded");
        }
        return ResponseEntity.ok("png-header");
    }
}
`,[['!Arrays.equals(prefix, png)','!"image/png".equals(file.getContentType())'],
    ['if (full) {','if (false) {']],j`
    ResultActions send(byte[] bytes, String type) throws Exception {
        var file = new MockMultipartFile("file", "probe.png", type, bytes);
        return log(mvc(new Desk()).perform(multipart("/photo").file(file)));
    }
    @Test void forged() throws Exception {
        send(new byte[]{1,2}, "image/png").andExpect(status().isUnsupportedMediaType());
    }
    @Test void signature() throws Exception {
        send(new byte[]{(byte)137,80,78,71,13,10,26,10}, "text/plain")
            .andExpect(status().isOk());
    }
    @Test void oversized() throws Exception {
        send(new byte[1025], "image/png").andExpect(status().is(413));
    }
    @Test void truncated() throws Exception {
        var file = new MockMultipartFile("file", "cut.png", "image/png",
            new byte[]{(byte)137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82});
        log(mvc(new Desk()).perform(multipart("/photo").file(file).param("full","true")))
            .andExpect(status().isUnsupportedMediaType());
    }
    @Test void complete() throws Exception {
        var bytes = new java.io.ByteArrayOutputStream();
        var image = new java.awt.image.BufferedImage(1,1,java.awt.image.BufferedImage.TYPE_INT_RGB);
        javax.imageio.ImageIO.write(image, "png", bytes);
        var file = new MockMultipartFile("file", "ok.png", "image/png", bytes.toByteArray());
        log(mvc(new Desk()).perform(multipart("/photo").file(file).param("full","true")))
            .andExpect(status().isOk()).andExpect(content().string("decoded"));
    }
`,'forged signature truncated complete');
