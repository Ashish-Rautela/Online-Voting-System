package com.voting.exception;

import org.springframework.http.HttpStatus;

/**
 * Custom exception that can be thrown anywhere in the application.
 * Captured by the GlobalExceptionHandler to return custom HTTP responses to the client.
 */
public class ApiException extends RuntimeException {

    private final HttpStatus status;

    public ApiException(String message, HttpStatus status) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
