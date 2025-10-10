package com.learnify.instructor.service;

import com.learnify.instructor.model.Course;
import com.learnify.instructor.model.Material;
import com.learnify.instructor.model.Instructor;
import com.learnify.instructor.repository.CourseRepository;
import com.learnify.instructor.repository.InstructorRepository;
import com.learnify.instructor.repository.MaterialRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class MaterialService {
    private final MaterialRepository materialRepository;
    private final CourseRepository courseRepository;
    private final InstructorRepository instructorRepository;

    private final Path uploadBaseDir;

    public MaterialService(MaterialRepository materialRepository,
                           CourseRepository courseRepository,
                           InstructorRepository instructorRepository,
                           @Value("${learnify.uploads.dir:uploads}") String uploadsDir) throws IOException {
        this.materialRepository = materialRepository;
        this.courseRepository = courseRepository;
        this.instructorRepository = instructorRepository;
        this.uploadBaseDir = Paths.get(uploadsDir).toAbsolutePath().normalize();
        Files.createDirectories(this.uploadBaseDir);
    }

    private Course assertOwnership(String instructorEmail, Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));
        if (!course.getInstructor().getEmail().equals(instructorEmail)) {
            throw new IllegalArgumentException("Not owner");
        }
        return course;
    }

    @Transactional
    public Material upload(String instructorEmail, Long courseId, MultipartFile file) throws IOException {
        Course course = assertOwnership(instructorEmail, courseId);
        String original = file.getOriginalFilename();
        if (original == null || original.isBlank()) original = "material";
        String ext = "";
        int dot = original.lastIndexOf('.');
        if (dot >= 0) ext = original.substring(dot);
        String storedName = UUID.randomUUID() + ext;
        Path target = uploadBaseDir.resolve(storedName);
        Files.copy(file.getInputStream(), target);

        Material m = new Material();
        m.setCourse(course);
        m.setMaterialName(original);
        m.setMaterialType(file.getContentType() != null ? file.getContentType() : MediaType.APPLICATION_OCTET_STREAM_VALUE);
        m.setStoragePath(target.toString());
        m.setUploadDate(Instant.now());
        return materialRepository.save(m);
    }

    @Transactional(readOnly = true)
    public List<Material> list(String anyUserEmail, Long courseId) {
        // Public listing for course materials; ensure course exists
        courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));
        return materialRepository.findByCourseId(courseId);
    }

    @Transactional(readOnly = true)
    public ResourceWithType getFile(String anyUserEmail, Long courseId, Long materialId) {
        // Public view of course material; ensure course exists and material belongs to it
        courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));
        Material m = materialRepository.findByIdAndCourseId(materialId, courseId)
                .orElseThrow(() -> new IllegalArgumentException("Material not found"));
        Resource res = new FileSystemResource(m.getStoragePath());
        if (!res.exists()) throw new IllegalArgumentException("File missing on server");
        return new ResourceWithType(res, m.getMaterialType(), m.getMaterialName());
    }

    @Transactional
    public void delete(String instructorEmail, Long courseId, Long materialId) throws IOException {
        // Ensure owner
        assertOwnership(instructorEmail, courseId);
        Material m = materialRepository.findByIdAndCourseId(materialId, courseId)
                .orElseThrow(() -> new IllegalArgumentException("Material not found"));
        Path p = Paths.get(m.getStoragePath());
        materialRepository.delete(m);
        try { Files.deleteIfExists(p); } catch (Exception ignored) {}
    }

    public record ResourceWithType(Resource resource, String contentType, String filename) {}
}
