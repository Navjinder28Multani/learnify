package com.learnify.instructor.dto;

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
}


