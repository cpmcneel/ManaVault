package com.manavault;

import com.manavault.repository.CardRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = "spring.autoconfigure.exclude=org.springframework.boot.jdbc.autoconfigure.DataSourceAutoConfiguration")
@AutoConfigureMockMvc
class OpenApiTests {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private CardRepository cardRepository;

    @Test
    void swaggerUiIsAvailable() throws Exception {
        mockMvc.perform(get("/swagger-ui/index.html"))
                .andExpect(status().isOk())
                .andExpect(content().string(org.hamcrest.Matchers.containsString("Swagger UI")));

        mockMvc.perform(get("/v3/api-docs/swagger-config"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.url").value("/v3/api-docs"));
    }

    @Test
    void apiDocsIncludeMetadataAndCardOperations() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.info.title").value("ManaVault API"))
                .andExpect(jsonPath("$.info.description").value(
                        "REST API for managing a Magic: The Gathering card collection"))
                .andExpect(jsonPath("$.info.version").value("1.0"))
                .andExpect(jsonPath("$.components.schemas.Card.properties.id.readOnly").value(true))
                .andExpect(jsonPath("$.paths['/api/cards'].get.summary").value("Get all cards"))
                .andExpect(jsonPath("$.paths['/api/cards'].post.summary").value("Add a card"))
                .andExpect(jsonPath("$.paths['/api/cards/{id}'].get.summary").value("Get a card by ID"))
                .andExpect(jsonPath("$.paths['/api/cards/{id}'].delete.summary").value("Delete a card"));
    }
}
