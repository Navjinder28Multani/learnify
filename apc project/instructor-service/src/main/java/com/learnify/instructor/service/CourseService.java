package com.learnify.instructor.service;

import com.learnify.instructor.model.Course;
import com.learnify.instructor.model.Instructor;
import com.learnify.instructor.repository.CourseRepository;
import com.learnify.instructor.repository.InstructorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CourseService {
    private final CourseRepository courseRepository;
    private final InstructorRepository instructorRepository;

    public CourseService(CourseRepository courseRepository, InstructorRepository instructorRepository) {
        this.courseRepository = courseRepository;
        this.instructorRepository = instructorRepository;
    }

    @Transactional
    public Course createCourse(String instructorEmail, String title, String description) {
        Instructor instructor = instructorRepository.findByEmail(instructorEmail)
                .orElseThrow(() -> new IllegalArgumentException("Instructor not found"));
        Course course = new Course();
        course.setTitle(title);
        course.setDescription(description);
        course.setInstructor(instructor);
        return courseRepository.save(course);
    }

    @Transactional
    public Course updateCourse(String instructorEmail, Long courseId, String title, String description) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));
        if (!course.getInstructor().getEmail().equals(instructorEmail)) {
            throw new IllegalArgumentException("Not owner");
        }
        course.setTitle(title);
        course.setDescription(description);
        return courseRepository.save(course);
    }

    @Transactional
    public void deleteCourse(String instructorEmail, Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));
        if (!course.getInstructor().getEmail().equals(instructorEmail)) {
            throw new IllegalArgumentException("Not owner");
        }
        courseRepository.delete(course);
    }

    public List<Course> getInstructorCourses(String instructorEmail) {
        Instructor instructor = instructorRepository.findByEmail(instructorEmail)
                .orElseThrow(() -> new IllegalArgumentException("Instructor not found"));
        return courseRepository.findByInstructorId(instructor.getId());
    }

    public List<Course> getAllCoursesPublic() {
        return courseRepository.findAll();
    }
}


