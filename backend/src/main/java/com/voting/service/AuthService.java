package com.voting.service;

import com.voting.dto.AuthResponse;
import com.voting.dto.LoginRequest;
import com.voting.dto.RegisterRequest;
import com.voting.entity.User;
import com.voting.enums.Role;
import com.voting.exception.ApiException;
import com.voting.repository.UserRepository;
import com.voting.security.JwtTokenProvider;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * Service class handling authentication logic (register and login).
 */
@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtTokenProvider jwtTokenProvider) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    /**
     * Register a new Voter user in the system.
     */
    public AuthResponse register(RegisterRequest request) {
        // Check if email already exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ApiException("Email is already registered.", HttpStatus.BAD_REQUEST);
        }

        // Check if Voter ID already exists
        if (userRepository.existsByVoterId(request.getVoterId())) {
            throw new ApiException("Voter ID is already registered.", HttpStatus.BAD_REQUEST);
        }

        // Create new Voter User
        User user = new User();
        user.setFullName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setVoterId(request.getVoterId());
        user.setWalletAddress(request.getWalletAddress());
        user.setPrivateKey(request.getPrivateKey());
        user.setRole(Role.VOTER);

        userRepository.save(user);

        // Generate JWT token
        String token = jwtTokenProvider.generateToken(user.getEmail(), user.getRole().name());

        return new AuthResponse(token, user.getRole().name(), user.getFullName(), user.getEmail(), user.getPrivateKey(), user.getWalletAddress());
    }

    /**
     * Authenticate user credentials and return JWT token.
     */
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ApiException("Invalid email or password.", HttpStatus.UNAUTHORIZED));

        // Check password match
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new ApiException("Invalid email or password.", HttpStatus.UNAUTHORIZED);
        }

        // Generate JWT token
        String token = jwtTokenProvider.generateToken(user.getEmail(), user.getRole().name());

        return new AuthResponse(token, user.getRole().name(), user.getFullName(), user.getEmail(), user.getPrivateKey(), user.getWalletAddress());
    }
}
