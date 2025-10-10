package com.learnify.student.service;

import com.learnify.student.dto.CourseDtos;
import com.learnify.student.model.Enrollment;
import com.learnify.student.model.Student;
import com.learnify.student.repository.EnrollmentRepository;
import com.learnify.student.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EnrollmentService {
    private final EnrollmentRepository enrollmentRepository;
    private final StudentRepository studentRepository;
    private final CourseClient courseClient;

    public EnrollmentService(EnrollmentRepository enrollmentRepository, StudentRepository studentRepository, CourseClient courseClient) {
        this.enrollmentRepository = enrollmentRepository;
        this.studentRepository = studentRepository;
        this.courseClient = courseClient;
    }

    public List<CourseDtos.CourseSummary> listAvailableCourses() {
        return courseClient.fetchAllCourses();
    }

    @Transactional
    public Long enroll(String studentEmail, Long courseId) {
        try {
            System.out.println("EnrollmentService - Starting enrollment for: " + studentEmail + " in course: " + courseId);
            
            Student student = studentRepository.findByEmail(studentEmail)
                    .orElseThrow(() -> new IllegalArgumentException("Student not found"));
            System.out.println("EnrollmentService - Found student: " + student.getName() + " (ID: " + student.getId() + ")");

            enrollmentRepository.findByStudentIdAndCourseId(student.getId(), courseId)
                    .ifPresent(e -> { 
                        System.out.println("EnrollmentService - Already enrolled in course: " + courseId);
                        throw new IllegalArgumentException("Already enrolled"); 
                    });
            System.out.println("EnrollmentService - No existing enrollment found, creating new one");

            Enrollment enrollment = new Enrollment();
            enrollment.setStudent(student);
            enrollment.setCourseId(courseId);
            System.out.println("EnrollmentService - Saving enrollment...");
            Enrollment saved = enrollmentRepository.save(enrollment);
            System.out.println("EnrollmentService - Enrollment saved with ID: " + saved.getId());
            return saved.getId();
        } catch (Exception e) {
            System.err.println("EnrollmentService - Enrollment failed: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    public List<Enrollment> listMyEnrollments(String studentEmail) {
        Student student = studentRepository.findByEmail(studentEmail)
                .orElseThrow(() -> new IllegalArgumentException("Student not found"));
        return enrollmentRepository.findByStudentId(student.getId());
    }

    @Transactional
    public void unenroll(String studentEmail, Long courseId) {
        Student student = studentRepository.findByEmail(studentEmail)
                .orElseThrow(() -> new IllegalArgumentException("Student not found"));
        enrollmentRepository.deleteByStudentIdAndCourseId(student.getId(), courseId);
    }
}


