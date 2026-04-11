package com.team_tree.urmole.application.service.image;

import java.util.ArrayList;
import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.team_tree.urmole.global.common.util.CustomFileUtil;
import com.team_tree.urmole.infrastructure.persistence.entity.ImageEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.ImageRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Service
@RequiredArgsConstructor
@Log4j2
@Transactional(readOnly = true)
public class ImageService {
    private final ImageRepository imageRepository;

    private final CustomFileUtil fileUtil;

    @Transactional
    public List<ImageEntity> save(List<MultipartFile> files) {
        if (files == null || files.isEmpty()) {
            return List.of();
        }

        List<String> savedNames = fileUtil.saveFiles(files);

        List<ImageEntity> imageEntities = new ArrayList<>();
        for (int i = 0; i < savedNames.size(); i++) {
            MultipartFile file = files.get(i);
            String savedName = savedNames.get(i);

            ImageEntity imageEntity = ImageEntity.builder()
                    .originalFileName(file.getOriginalFilename())
                    .storedName(savedName)
                    .url("/api/images/" + savedName)
                    .size(file.getSize())
                    .build();

            imageEntities.add(imageRepository.save(imageEntity));
        }

        return imageEntities;
    }

    @Transactional
    public ImageEntity save(MultipartFile file) {
        if (file == null) {
            throw new IllegalArgumentException("파일이 null입니다.");
        }

        String savedName = fileUtil.saveFile(file);

        ImageEntity entity = ImageEntity.builder()
            .originalFileName(file.getOriginalFilename())
            .storedName(savedName)
            .url("/api/images/" + savedName)
            .size(file.getSize())
            .build();

        return imageRepository.save(entity);
    }

    public ResponseEntity<Resource> getFile(String fileName) {
        return fileUtil.getFile(fileName);
    }

    public ResponseEntity<Resource> getFileWithPath(String fileName, String path) {
        log.info(fileName + " " + path);
        return fileUtil.getFile(fileName, path);
    }

    public ResponseEntity<Resource> getThumbnail(String fileName) {
        return fileUtil.getThumbnail(fileName);
    }

    @Transactional
    public void delete(List<String> fileNames) {
        // 먼저 파일 삭제 시도 (실패 시 DB 삭제도 안 일어남)
        fileUtil.deleteFiles(fileNames);

        for (String fileName : fileNames) {
            imageRepository.deleteByStoredName(fileName);
        }
    }
}
