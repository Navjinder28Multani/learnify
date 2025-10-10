package com.learnify.instructor.service;

import com.learnify.instructor.dto.AuthDtos;
import com.learnify.instructor.model.Instructor;
import com.learnify.instructor.repository.InstructorRepository;
import com.learnify.instructor.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
public class InstructorService {
    private final InstructorRepository instructorRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public InstructorService(InstructorRepository instructorRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.instructorRepository = instructorRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthDtos.JwtResponse signup(AuthDtos.SignupRequest request) {
        if (instructorRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already in use");
        }
        Instructor instructor = new Instructor();
        instructor.setName(request.getName());
        instructor.setEmail(request.getEmail());
        instructor.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        instructorRepository.save(instructor);
        String token = jwtService.generateToken(instructor.getEmail(), Map.of("role", "INSTRUCTOR"));
        return new AuthDtos.JwtResponse(token);
    }

    public AuthDtos.JwtResponse login(AuthDtos.LoginRequest request) {
        Instructor instructor = instructorRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));
        if (!passwordEncoder.matches(request.getPassword(), instructor.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid credentials");
        }
        String token = jwtService.generateToken(instructor.getEmail(), Map.of("role", "INSTRUCTOR"));
        return new AuthDtos.JwtResponse(token);
    }
}


