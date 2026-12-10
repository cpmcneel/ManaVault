package com.manavault.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(info = @Info(
        title = "ManaVault API",
        description = "REST API for managing a Magic: The Gathering card collection",
        version = "1.0"
))
public class OpenApiConfig {
}
