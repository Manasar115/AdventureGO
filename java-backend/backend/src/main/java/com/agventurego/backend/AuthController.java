package com.agventurego.backend;

import com.agventurego.backend.dto.AuthResponse;
import com.agventurego.backend.dto.LoginRequest;
import com.agventurego.backend.dto.RegisterRequest;
import com.agventurego.backend.repository.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;
    private final JwtService jwtService;

    public AuthController(
            AuthService authService,
            UserRepository userRepository,
            JwtService jwtService) {
        this.authService = authService;
        this.userRepository = userRepository;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(
            @RequestHeader("Authorization") String authorization) {

        String token = authorization.replace("Bearer ", "");
        String email = jwtService.extractEmail(token);

        return userRepository.findByEmail(email)
                .map(user -> ResponseEntity.ok(
                        new AuthResponse(
                                null,
                                user.getId(),
                                user.getName(),
                                user.getEmail(),
                                user.getPhone(),
                                user.getRole()
                        )
                ))
                .orElse(ResponseEntity.notFound().build());
    }
}