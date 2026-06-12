package com.voting.dto;

/**
 * Data Transfer Object for authentication response payload (JWT + User info + Private key).
 * Returns the voter's private key to the frontend to enable client-side local transaction signing.
 */
public class AuthResponse {

    private String token;
    private String role;
    private String fullName;
    private String email;
    private String privateKey;
    private String walletAddress;

    // Constructors
    public AuthResponse() {}

    public AuthResponse(String token, String role, String fullName, String email, String privateKey, String walletAddress) {
        this.token = token;
        this.role = role;
        this.fullName = fullName;
        this.email = email;
        this.privateKey = privateKey;
        this.walletAddress = walletAddress;
    }

    // Getters and Setters
    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPrivateKey() {
        return privateKey;
    }

    public void setPrivateKey(String privateKey) {
        this.privateKey = privateKey;
    }

    public String getWalletAddress() {
        return walletAddress;
    }

    public void setWalletAddress(String walletAddress) {
        this.walletAddress = walletAddress;
    }
}
