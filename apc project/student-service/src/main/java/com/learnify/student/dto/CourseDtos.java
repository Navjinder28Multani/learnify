package com.learnify.student.dto;

import java.time.Instant;

public class CourseDtos {
    public static class CourseSummary {
        private Long id;
        private String title;
        private String description;
        private Long instructorId;
        private String instructorName;

        public CourseSummary() {}

        public CourseSummary(Long id, String title, String description, Long instructorId, String instructorName) {
            this.id = id;
            this.title = title;
            this.description = description;
            this.instructorId = instructorId;
            this.instructorName = instructorName;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public Long getInstructorId() { return instructorId; }
        public void setInstructorId(Long instructorId) { this.instructorId = instructorId; }
        public String getInstructorName() { return instructorName; }
        public void setInstructorName(String instructorName) { this.instructorName = instructorName; }
    }

    public static class EnrollmentResponse {
        private Long enrollmentId;
        private Long courseId;
        private Instant enrolledAt;

        public EnrollmentResponse() {}

        public EnrollmentResponse(Long enrollmentId, Long courseId, Instant enrolledAt) {
            this.enrollmentId = enrollmentId;
            this.courseId = courseId;
            this.enrolledAt = enrolledAt;
        }

        public Long getEnrollmentId() { return enrollmentId; }
        public void setEnrollmentId(Long enrollmentId) { this.enrollmentId = enrollmentId; }
        public Long getCourseId() { return courseId; }
        public void setCourseId(Long courseId) { this.courseId = courseId; }
        public Instant getEnrolledAt() { return enrolledAt; }
        public void setEnrolledAt(Instant enrolledAt) { this.enrolledAt = enrolledAt; }
    }
}


