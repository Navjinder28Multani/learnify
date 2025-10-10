package com.learnify.instructor.repository;

import com.learnify.instructor.model.Material;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MaterialRepository extends JpaRepository<Material, Long> {
    List<Material> findByCourseId(Long courseId);
    Optional<Material> findByIdAndCourseId(Long id, Long courseId);
}
