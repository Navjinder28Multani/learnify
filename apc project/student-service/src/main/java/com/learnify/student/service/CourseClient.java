package com.learnify.student.service;

import com.learnify.student.dto.CourseDtos;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;

@Service
public class CourseClient {
    private final WebClient webClient;

    public CourseClient(@Value("${learnify.instructor.base-url}") String baseUrl) {
        this.webClient = WebClient.builder().baseUrl(baseUrl).build();
    }

    public List<CourseDtos.CourseSummary> fetchAllCourses() {
        try {
            return webClient.get()
                    .uri("/api/courses/public/all")
                    .retrieve()
                    .bodyToFlux(CourseDtos.CourseSummary.class)
                    .collectList()
                    .block();
        } catch (Exception e) {
            System.err.println("Failed to fetch courses from instructor service: " + e.getMessage());
            e.printStackTrace();
            return List.of(); // Return empty list on error
        }
    }
}


