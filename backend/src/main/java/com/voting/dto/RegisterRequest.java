package com.voting.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Data Transfer Object for voter registration requests.
 * Includes privateKey to store the voter's automatically generated cryptographic key.
 */
public class RegisterRequest {

    @NotBlank(message = "Full name is required")
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters long")
    private String password;

    @NotBlank(message = "Voter ID is required")
    private String voterId;

    @NotBlank(message = "Wallet address is required")
    private String walletAddress;

    @NotBlank(message = "Private key is required")
    private String privateKey;

    // Constructors
    public RegisterRequest() {}

    public RegisterRequest(String name, String email, String password, String voterId, String walletAddress, String privateKey) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.voterId = voterId;
        this.walletAddress = walletAddress;
        this.privateKey = privateKey;
    }

    // Getters and Setters
    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getVoterId() {
        return voterId;
    }

    public void setVoterId(String voterId) {
        this.voterId = voterId;
    }

    public String getWalletAddress() {
        return walletAddress;
    }

    public void setWalletAddress(String walletAddress) {
        this.walletAddress = walletAddress;
    }

    public String getPrivateKey() {
        return privateKey;
    }

    public void setPrivateKey(String privateKey) {
        this.privateKey = privateKey;
    }
}
