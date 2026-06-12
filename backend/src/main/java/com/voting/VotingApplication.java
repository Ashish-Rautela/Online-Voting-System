package com.voting;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Main Application Bootstrapper
 * 
 * This class serves as the entry point for the Spring Boot backend server.
 * It initializes the Spring application context, runs the embedded Tomcat container,
 * and starts all Spring components.
 */
@SpringBootApplication
public class VotingApplication {

    public static void main(String[] args) {
        SpringApplication.run(VotingApplication.class, args);
    }
}
