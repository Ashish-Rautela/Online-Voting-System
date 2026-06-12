package com.voting.entity;

import com.voting.enums.Role;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

/**
 * MongoDB Document representing a User.
 * Stores account details for both Voters and Admins.
 * Includes privateKey to enable automatic background transaction signing without MetaMask.
 */
@Document(collection = "users")
public class User {

    @Id
    private String id;

    private String fullName;
    private String email;
    private String password;
    private String voterId;
    private String walletAddress;
    private String privateKey;
    private Role role;
    private LocalDateTime createdAt;

    // Default Constructor
    public User() {
        this.createdAt = LocalDateTime.now();
        this.role = Role.VOTER; // Default role is VOTER
    }

    // Parameterized Constructor
    public User(String fullName, String email, String password, String voterId, String walletAddress, String privateKey, Role role) {
        this.fullName = fullName;
        this.email = email;
        this.password = password;
        this.voterId = voterId;
        this.walletAddress = walletAddress;
        this.privateKey = privateKey;
        this.role = role;
        this.createdAt = LocalDateTime.now();
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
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

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
