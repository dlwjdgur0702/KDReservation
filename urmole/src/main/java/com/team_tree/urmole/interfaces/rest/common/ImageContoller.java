package com.team_tree.urmole.interfaces.rest.common;

import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.application.service.image.ImageService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/images")
@RequiredArgsConstructor
public class ImageContoller {
    private final ImageService imageService;

    public ResponseEntity<Resource> getFile(String fileName) {
        return imageService.getFile(fileName);
    }
}
