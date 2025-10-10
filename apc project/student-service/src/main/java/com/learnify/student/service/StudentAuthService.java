package com.learnify.student.service;

import com.learnify.student.dto.AuthDtos;
import com.learnify.student.model.Student;
import com.learnify.student.repository.StudentRepository;
import com.learnify.student.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
public class StudentAuthService {
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public StudentAuthService(StudentRepository studentRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthDtos.JwtResponse signup(AuthDtos.SignupRequest request) {
        if (studentRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already in use");
        }
        Student student = new Student();
        student.setName(request.getName());
        student.setEmail(request.getEmail());
        student.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        studentRepository.save(student);
        String token = jwtService.generateToken(student.getEmail(), Map.of("role", "STUDENT"));
        return new AuthDtos.JwtResponse(token);
    }

    public AuthDtos.JwtResponse login(AuthDtos.LoginRequest request) {
        Student student = studentRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));
        if (!passwordEncoder.matches(request.getPassword(), student.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid credentials");
        }
        String token = jwtService.generateToken(student.getEmail(), Map.of("role", "STUDENT"));
        return new AuthDtos.JwtResponse(token);
    }
}


