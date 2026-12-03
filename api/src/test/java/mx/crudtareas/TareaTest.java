package mx.crudtareas;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.springframework.http.MediaType.APPLICATION_JSON;

@SpringBootTest(properties="spring.datasource.url=jdbc:h2:mem:test;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc
class TareaTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    final String api = "/api/tareas";
    final String ejemplo = """
        {"titulo":"Entregar reporte","detalle":"Revisar la documentación","prioridad":2,"estado":"PENDIENTE"}
        """;

    @Test void crearLeerEditarEliminar() throws Exception {
        var created = mvc.perform(post(api).contentType(APPLICATION_JSON).content(ejemplo))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.prioridad").value(2))
            .andReturn().getResponse();
        String individual = api + "/" + json.readTree(created.getContentAsString()).get("id").asLong();
        mvc.perform(get(api)).andExpect(status().isOk()).andExpect(jsonPath("$[0].titulo").value("Entregar reporte"));
        mvc.perform(get(individual)).andExpect(status().isOk()).andExpect(jsonPath("$.estado").value("PENDIENTE"));
        mvc.perform(put(individual).contentType(APPLICATION_JSON)
            .content(ejemplo.replace("2", "5").replace("PENDIENTE", "EN_PROGRESO")))
            .andExpect(status().isOk()).andExpect(jsonPath("$.prioridad").value(5))
            .andExpect(jsonPath("$.estado").value("EN_PROGRESO"));
        mvc.perform(delete(individual)).andExpect(status().isNoContent());
        mvc.perform(get(individual)).andExpect(status().isNotFound());
    }

    @Test void rechazaCantidadInvalida() throws Exception {
        mvc.perform(post(api).contentType(APPLICATION_JSON).content(ejemplo.replace("2", "0")))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.campos[0]").value("prioridad"));
    }
}
