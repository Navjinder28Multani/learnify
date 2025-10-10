package com.learnify.instructor.controller;

import com.learnify.instructor.dto.CourseDtos;
import com.learnify.instructor.model.Course;
import com.learnify.instructor.service.CourseService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/courses")
public class CourseController {
    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    @GetMapping("/public/all")
    public ResponseEntity<List<CourseDtos.CourseSummary>> allPublic() {
        List<CourseDtos.CourseSummary> result = courseService.getAllCoursesPublic().stream()
                .map(c -> new CourseDtos.CourseSummary(
                        c.getId(),
                        c.getTitle(),
                        c.getDescription(),
                        c.getInstructor().getId(),
                        c.getInstructor().getName()
                ))
                .collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/mine")
    public ResponseEntity<List<Course>> mine(Authentication authentication) {
        return ResponseEntity.ok(courseService.getInstructorCourses(authentication.getName()));
    }

    @PostMapping
    public ResponseEntity<Course> create(Authentication authentication, @RequestBody Map<String, String> body) {
        String title = body.getOrDefault("title", "");
        String description = body.getOrDefault("description", "");
        return ResponseEntity.ok(courseService.createCourse(authentication.getName(), title, description));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Course> update(Authentication authentication, @PathVariable Long id, @RequestBody Map<String, String> body) {
        String title = body.getOrDefault("title", "");
        String description = body.getOrDefault("description", "");
        return ResponseEntity.ok(courseService.updateCourse(authentication.getName(), id, title, description));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Authentication authentication, @PathVariable Long id) {
        courseService.deleteCourse(authentication.getName(), id);
        return ResponseEntity.noContent().build();
    }
}


