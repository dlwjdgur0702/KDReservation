package com.team_tree.urmole.global.common.util;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import net.coobird.thumbnailator.Thumbnails;

@Component
@Log4j2
@RequiredArgsConstructor
public class CustomFileUtil {
    @Value("${com.team_tree.upload.path}")
    private String uploadPath;

    @PostConstruct
    public void init() {
        File rootFolder = new File(uploadPath);

        if (!rootFolder.exists()) {
            rootFolder.mkdirs();
        }

        uploadPath = rootFolder.getAbsolutePath();

        log.info("-------------------------");
        log.info("파일 업로드 경로 : {}", uploadPath);
    }

    public List<String> saveFiles(List<MultipartFile> files) throws RuntimeException {
        if (files == null || files.isEmpty()) {
            return List.of();
        }

        List<String> uploadNames = new ArrayList<>();
        log.info("files is not empty");
        for (MultipartFile file : files) {
            String originalFilename = file.getOriginalFilename();
            if (originalFilename == null || originalFilename.isBlank()) {
                throw new IllegalArgumentException("파일명이 null이거나 비어있습니다.");
            }

            String savedName = UUID.randomUUID().toString() + "_" + originalFilename;

            Path savePath = Paths.get(uploadPath, savedName);
            log.info("savePath : {}", savePath);

            try {
                Files.copy(file.getInputStream(), savePath, StandardCopyOption.REPLACE_EXISTING);

                String contentType = file.getContentType();

                if (contentType != null && contentType.startsWith("image/")) {
                    Path thumbnailPath = Paths.get(uploadPath, "s_" + savedName);

                    Thumbnails.of(savePath.toFile())
                            .size(200, 200)
                            .toFile(thumbnailPath.toFile());
                }
                uploadNames.add(savedName);
            } catch (IOException e) {
                log.error("파일 저장 중 에러 발생: {}", e.getMessage(), e);
                throw new RuntimeException("파일 저장 실패: " + e.getMessage(), e);
            }
        }

        return uploadNames;
    }

    public String saveFile(MultipartFile file) throws RuntimeException {
        if (file == null) {
            throw new RuntimeException("파일을 읽을 수 없습니다.");
        }

        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || originalFilename.isBlank()) {
            log.warn("파일명이 null이거나 비어있습니다. 건너뜁니다.");
            throw new RuntimeException("파일명이 null이거나 비어있습니다.");
        }

        String savedName = UUID.randomUUID().toString() + "_" + originalFilename;

        Path savePath = Paths.get(uploadPath, savedName);
        log.info("savePath : {}", savePath);

        try {
            Files.copy(file.getInputStream(), savePath, StandardCopyOption.REPLACE_EXISTING);

            String contentType = file.getContentType();

            if (contentType != null && contentType.startsWith("image/")) {
                Path thumbnailPath = Paths.get(uploadPath, "s_" + savedName);

                Thumbnails.of(savePath.toFile())
                        .size(200, 200)
                        .toFile(thumbnailPath.toFile());
            }
            return savedName;
        } catch (IOException e) {
            log.error("파일 저장 중 에러 발생: {}", e.getMessage(), e);
            throw new RuntimeException("파일 저장 실패: " + e.getMessage(), e);
        }
    }

    public ResponseEntity<Resource> getFile(String fileName) {
        Resource resource = new FileSystemResource(uploadPath + File.separator + fileName);

        if (!resource.isReadable()) {
            log.warn("파일을 읽을 수 없습니다: {}", fileName);
            return ResponseEntity.notFound().build();
        }

        HttpHeaders headers = new HttpHeaders();

        try {
            headers.add("Content-Type", Files.probeContentType(resource.getFile().toPath()));
        } catch (Exception e) {
            log.error("Content-Type 확인 중 에러 발생: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }

        return ResponseEntity.ok().headers(headers).body(resource);
    }

    public ResponseEntity<Resource> getFile(String fileName, String path) {
        if (path == null || path.isBlank()) {
            return getFile(fileName);
        }

        String newUploadPath = uploadPath + File.separator + path;
        Resource resource = new FileSystemResource(newUploadPath + File.separator + fileName);
        log.info("newUploadPath : {}", newUploadPath);
        log.info("fileName : {}", fileName);
        if (!resource.isReadable()) {
            log.warn("파일을 읽을 수 없습니다: {}", fileName);
            return ResponseEntity.notFound().build();
        }

        HttpHeaders headers = new HttpHeaders();

        try {
            headers.add("Content-Type", Files.probeContentType(resource.getFile().toPath()));
        } catch (Exception e) {
            log.error("Content-Type 확인 중 에러 발생: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }

        return ResponseEntity.ok().headers(headers).body(resource);
    }

    public ResponseEntity<Resource> getThumbnail(String fileName) {
        Resource resource = new FileSystemResource(uploadPath + File.separator + "s_" + fileName);

        if (!resource.isReadable()) {
            log.warn("썸네일을 읽을 수 없습니다: {}", fileName);
            return ResponseEntity.notFound().build();
        }

        HttpHeaders headers = new HttpHeaders();

        try {
            headers.add("Content-Type", Files.probeContentType(resource.getFile().toPath()));
        } catch (Exception e) {
            log.error("Content-Type 확인 중 에러 발생: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }

        return ResponseEntity.ok().headers(headers).body(resource);
    }

    public void deleteFiles(List<String> fileNames) {
        if (fileNames == null || fileNames.isEmpty()) {
            return;
        }

        fileNames.forEach(fileName -> {
            log.info("삭제할 파일: {}", fileName);

            Path filePath = Paths.get(uploadPath, fileName);

            try {
                Files.deleteIfExists(filePath);

                // 썸네일 파일 삭제 (파일명이 "s_"로 시작하지 않는 경우만)
                if (!fileName.startsWith("s_")) {
                    Path thumbnailPath = Paths.get(uploadPath, "s_" + fileName);
                    Files.deleteIfExists(thumbnailPath);
                }
            } catch (IOException e) {
                log.error("파일 삭제 중 에러 발생 ({}): {}", fileName, e.getMessage());
                throw new RuntimeException("파일 삭제 실패: " + e.getMessage(), e);
            }
        });
    }
}
