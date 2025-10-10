package com.learnify.student.controller;

import com.learnify.student.dto.CourseDtos;
import com.learnify.student.model.Enrollment;
import com.learnify.student.service.EnrollmentService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
public class CourseController {
    private final EnrollmentService enrollmentService;

    public CourseController(EnrollmentService enrollmentService) {
        this.enrollmentService = enrollmentService;
    }

    @GetMapping("/all")
    public ResponseEntity<List<CourseDtos.CourseSummary>> all() {
        return ResponseEntity.ok(enrollmentService.listAvailableCourses());
    }

    @PostMapping("/enroll/{courseId}")
    public ResponseEntity<Long> enroll(Authentication authentication, @PathVariable Long courseId) {
        System.out.println("CourseController - enroll method called with courseId: " + courseId);
        System.out.println("CourseController - Authentication: " + (authentication != null ? authentication.getName() : "null"));
        
        try {
            if (authentication == null || authentication.getName() == null) {
                System.err.println("CourseController - Authentication is null or name is null");
                return ResponseEntity.badRequest().build();
            }
            System.out.println("CourseController - Enrolling student: " + authentication.getName() + " in course: " + courseId);
            Long id = enrollmentService.enroll(authentication.getName(), courseId);
            System.out.println("CourseController - Enrollment successful, returning ID: " + id);
            return ResponseEntity.ok(id);
        } catch (Exception e) {
            System.err.println("CourseController - Enrollment failed: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/mine")
    public ResponseEntity<List<Enrollment>> mine(Authentication authentication) {
        return ResponseEntity.ok(enrollmentService.listMyEnrollments(authentication.getName()));
    }

    @PostMapping("/unenroll/{courseId}")
    public ResponseEntity<Void> unenroll(Authentication authentication, @PathVariable Long courseId) {
        enrollmentService.unenroll(authentication.getName(), courseId);
        return ResponseEntity.noContent().build();
    }
}


