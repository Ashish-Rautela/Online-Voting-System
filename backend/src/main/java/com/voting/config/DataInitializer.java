package com.voting.config;

import com.voting.entity.User;
import com.voting.enums.Role;
import com.voting.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * DataInitializer runs on application startup to check if a default admin account exists.
 * Seeding includes the default Hardhat pre-funded admin private key to support zero-MetaMask contract deployments.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        String adminEmail = "admin@voting.com";

        if (!userRepository.existsByEmail(adminEmail)) {
            User admin = new User();
            admin.setFullName("System Admin");
            admin.setEmail(adminEmail);
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole(Role.ADMIN);
            admin.setVoterId("ADMIN001");
            admin.setWalletAddress("0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"); // Hardhat account 1 address
            admin.setPrivateKey("0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"); // Hardhat account 1 private key

            userRepository.save(admin);
            System.out.println("=================================================");
            System.out.println("DEFAULT ADMIN ACCOUNT CREATED SUCCESSFULLY:");
            System.out.println("Email: " + adminEmail);
            System.out.println("Password: admin123");
            System.out.println("=================================================");
        } else {
            System.out.println("=================================================");
            System.out.println("ADMIN ACCOUNT ALREADY EXISTS IN DATABASE");
            System.out.println("=================================================");
        }
    }
}
