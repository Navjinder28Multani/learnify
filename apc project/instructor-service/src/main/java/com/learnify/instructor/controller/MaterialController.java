package com.learnify.instructor.controller;

import com.learnify.instructor.model.Material;
import com.learnify.instructor.service.MaterialService;
import com.learnify.instructor.service.MaterialService.ResourceWithType;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/courses/{courseId}/materials")
public class MaterialController {
    private final MaterialService materialService;

    public MaterialController(MaterialService materialService) {
        this.materialService = materialService;
    }

    @GetMapping
    public ResponseEntity<List<Material>> list(Authentication auth, @PathVariable Long courseId) {
        return ResponseEntity.ok(materialService.list(auth.getName(), courseId));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Material> upload(Authentication auth,
                                           @PathVariable Long courseId,
                                           @RequestPart("file") MultipartFile file) throws IOException {
        Material saved = materialService.upload(auth.getName(), courseId, file);
        return new ResponseEntity<>(saved, HttpStatus.CREATED);
    }

    @GetMapping("/{materialId}/download")
    public ResponseEntity<Resource> download(Authentication auth,
                                             @PathVariable Long courseId,
                                             @PathVariable Long materialId) {
        ResourceWithType r = materialService.getFile(auth.getName(), courseId, materialId);
        String filename = URLEncoder.encode(r.filename(), StandardCharsets.UTF_8).replace("+", "%20");
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(r.contentType()));
        // inline allows browser to preview if possible
        headers.setContentDisposition(ContentDisposition.inline().filename(filename).build());
        return new ResponseEntity<>(r.resource(), headers, HttpStatus.OK);
    }

    @DeleteMapping("/{materialId}")
    public ResponseEntity<Void> delete(Authentication auth,
                                       @PathVariable Long courseId,
                                       @PathVariable Long materialId) throws IOException {
        materialService.delete(auth.getName(), courseId, materialId);
        return ResponseEntity.noContent().build();
    }
}
