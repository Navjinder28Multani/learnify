package com.learnify.instructor.controller;

import com.learnify.instructor.dto.AuthDtos;
import com.learnify.instructor.service.InstructorService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final InstructorService instructorService;

    public AuthController(InstructorService instructorService) {
        this.instructorService = instructorService;
    }

    @PostMapping("/signup")
    public ResponseEntity<AuthDtos.JwtResponse> signup(@Valid @RequestBody AuthDtos.SignupRequest request) {
        return ResponseEntity.ok(instructorService.signup(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthDtos.JwtResponse> login(@Valid @RequestBody AuthDtos.LoginRequest request) {
        return ResponseEntity.ok(instructorService.login(request));
    }
}


