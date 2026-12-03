package mx.crudtareas;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.net.URI;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/tareas")
public class TareaController {
    enum Estado { PENDIENTE, EN_PROGRESO, COMPLETADA }

    record Entrada(
        @NotBlank @Size(max=100) String titulo,
        @NotBlank @Size(max=3000) String detalle,
        @NotNull @Min(1) @Max(5) Integer prioridad,
        @NotNull Estado estado,
        @Size(max=500) String notas
    ) {}

    record Tarea(long id, String titulo, String detalle, int prioridad,
                      Estado estado, String notas, OffsetDateTime creadaEn) {}

    static final RowMapper<Tarea> FILA = (rs, n) -> new Tarea(
        rs.getLong("id"), rs.getString("titulo"), rs.getString("detalle"),
        rs.getInt("prioridad"), Estado.valueOf(rs.getString("estado")),
        rs.getString("notas"), rs.getObject("creada_en", OffsetDateTime.class)
    );

    private final JdbcTemplate sql;

    TareaController(JdbcTemplate sql) { this.sql = sql; }

    @GetMapping
    List<Tarea> listar() {
        return sql.query("SELECT * FROM tareas ORDER BY id DESC", FILA);
    }

    @GetMapping("/{id}")
    Tarea consultar(@PathVariable long id) {
        return sql.query("SELECT * FROM tareas WHERE id = ?", FILA, id)
            .stream().findFirst().orElseThrow(TareaController::noExiste);
    }

    @PostMapping
    ResponseEntity<Tarea> crear(@Valid @RequestBody Entrada body) {
        var claves = new GeneratedKeyHolder();
        sql.update(c -> {
            var p = c.prepareStatement(
                "INSERT INTO tareas(titulo,detalle,prioridad,estado,notas) VALUES (?,?,?,?,?)",
                new String[]{"ID"});
            p.setString(1, body.titulo().strip());
            p.setString(2, body.detalle().strip());
            p.setInt(3, body.prioridad());
            p.setString(4, body.estado().name());
            p.setString(5, notas(body));
            return p;
        }, claves);
        long id = claves.getKey().longValue();
        return ResponseEntity.created(URI.create("/api/tareas/" + id)).body(consultar(id));
    }

    @PutMapping("/{id}")
    Tarea actualizar(@PathVariable long id, @Valid @RequestBody Entrada body) {
        int count = sql.update(
            "UPDATE tareas SET titulo=?,detalle=?,prioridad=?,estado=?,notas=? WHERE id=?",
            body.titulo().strip(), body.detalle().strip(), body.prioridad(),
            body.estado().name(), notas(body), id);
        if (count == 0) throw noExiste();
        return consultar(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void eliminar(@PathVariable long id) {
        if (sql.update("DELETE FROM tareas WHERE id=?", id) == 0) throw noExiste();
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Map<String, Object> camposInvalidos(MethodArgumentNotValidException ex) {
        return Map.of("detail", "Revisa los campos obligatorios y sus límites.",
            "campos", ex.getFieldErrors().stream().map(e -> e.getField()).distinct().toList());
    }

    private static String notas(Entrada body) {
        return body.notas() == null ? "" : body.notas().strip();
    }

    private static ResponseStatusException noExiste() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "No existe esa tarea.");
    }
}
