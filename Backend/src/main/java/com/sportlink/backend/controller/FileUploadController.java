package com.sportlink.backend.controller;

import com.sportlink.backend.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class FileUploadController {

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg", "image/png", "image/webp", "image/gif", "video/mp4"
    );

    @Value("${app.upload.dir}")
    private String uploadDir;

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<String>> upload(@RequestParam("file") MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("File must not be empty"));
        }
        if (file.getSize() > 5_242_880) {
            return ResponseEntity.badRequest().body(ApiResponse.error("File size must not exceed 5 MB"));
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType)) {
            return ResponseEntity.badRequest().body(ApiResponse.error(
                    "Unsupported file type. Allowed: jpeg, png, webp, gif, mp4"));
        }

        try {
            String original = file.getOriginalFilename();
            String extension = (original != null && original.contains("."))
                    ? original.substring(original.lastIndexOf('.') + 1)
                    : "bin";
            String safeFilename = UUID.randomUUID() + "." + extension;

            var uploadPath = Paths.get(System.getProperty("user.dir")).resolve(uploadDir);
            Files.createDirectories(uploadPath);
            Files.copy(file.getInputStream(), uploadPath.resolve(safeFilename), StandardCopyOption.REPLACE_EXISTING);

            return ResponseEntity.ok(ApiResponse.ok("/uploads/" + safeFilename));
        } catch (IOException e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("File upload failed: " + e.getMessage()));
        }
    }
}
