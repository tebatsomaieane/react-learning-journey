package com.example.springnotes;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class SpringNotesApplicationTests {
    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper mapper;

    @Test
    void registerLoginCrudRefreshAndRotateRefreshToken() throws Exception {
        JsonNode tokens = register("alice");
        String access = tokens.get("accessToken").asText();
        String refresh = tokens.get("refreshToken").asText();

        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + access))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("alice"));

        MvcResult created = mvc.perform(post("/api/notes")
                        .header("Authorization", "Bearer " + access)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"First note","body":"hello","status":"TODO","priority":"MEDIUM"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("First note"))
                .andExpect(jsonPath("$.activities[0].action").value("created"))
                .andReturn();

        long noteId = mapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        mvc.perform(get("/api/notes")
                        .header("Authorization", "Bearer " + access)
                        .param("status", "TODO")
                        .param("q", "first")
                        .param("page", "0")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].id").value(noteId));

        mvc.perform(patch("/api/notes/" + noteId)
                        .header("Authorization", "Bearer " + access)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"First note","body":"hello","status":"DONE","priority":"HIGH"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DONE"))
                .andExpect(jsonPath("$.version").value(1));

        JsonNode rotated = refresh(refresh);
        String newAccess = rotated.get("accessToken").asText();
        String newRefresh = rotated.get("refreshToken").asText();

        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + newAccess))
                .andExpect(status().isOk());

        mvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(java.util.Map.of("refreshToken", refresh))))
                .andExpect(status().isUnauthorized());

        mvc.perform(delete("/api/notes/" + noteId).header("Authorization", "Bearer " + newAccess))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/notes/" + noteId).header("Authorization", "Bearer " + newAccess))
                .andExpect(status().isNotFound());
    }

    @Test
    void requiresAuthenticationAndValidatesRequests() throws Exception {
        mvc.perform(get("/api/notes"))
                .andExpect(status().isUnauthorized());

        String access = register("bob").get("accessToken").asText();

        mvc.perform(post("/api/notes")
                        .header("Authorization", "Bearer " + access)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"","status":"TODO","priority":"LOW"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.title").exists());
    }

    @Test
    void hidesOtherUsersNotes() throws Exception {
        String aliceAccess = register("alice2").get("accessToken").asText();
        String bobAccess = register("bob2").get("accessToken").asText();

        MvcResult created = mvc.perform(post("/api/notes")
                        .header("Authorization", "Bearer " + aliceAccess)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Private","status":"TODO","priority":"LOW"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();

        long noteId = mapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        mvc.perform(get("/api/notes/" + noteId).header("Authorization", "Bearer " + bobAccess))
                .andExpect(status().isNotFound());
    }

    private JsonNode register(String username) throws Exception {
        MvcResult result = mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(java.util.Map.of(
                                "username", username,
                                "email", username + "@example.com",
                                "password", "secret123"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        return mapper.readTree(result.getResponse().getContentAsString());
    }

    private JsonNode refresh(String refreshToken) throws Exception {
        MvcResult result = mvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(java.util.Map.of("refreshToken", refreshToken))))
                .andExpect(status().isOk())
                .andReturn();
        return mapper.readTree(result.getResponse().getContentAsString());
    }
}
