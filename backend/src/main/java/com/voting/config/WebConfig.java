package com.voting.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Web Configuration to enable Cross-Origin Resource Sharing (CORS).
 * Allows the React frontend running on port 5173 to communicate with the Spring Boot backend on port 8080.
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**") // Allow CORS on all endpoints
                .allowedOrigins("http://localhost:5173") // Allow React dev server origin
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS") // HTTP methods permitted
                .allowedHeaders("*") // Permitted HTTP request headers
                .allowCredentials(true) // Allow cookie/auth credentials
                .maxAge(3600); // Cache CORS pre-flight response for 1 hour
    }
}
