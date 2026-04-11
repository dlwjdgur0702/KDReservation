package com.team_tree.urmole.interfaces.rest.common;

import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.application.service.image.ImageService;

import lombok.RequiredArgsConstructor;


@RestController
@RequestMapping("/api/images")
@RequiredArgsConstructor
public class ImageContoller {
    private final ImageService imageService;

    @GetMapping("/{fileName}")
    public ResponseEntity<Resource> getFile(@PathVariable("fileName") String fileName) {
        return imageService.getFile(fileName);
    }

    @GetMapping("/{path}/{fileName}")
    public ResponseEntity<Resource> getFileWithPath(@PathVariable("fileName") String fileName, @PathVariable("path") String path) {
        return imageService.getFileWithPath(fileName, path);
    }
    
    

    @GetMapping("/thumbnails/{fileName}")
    public ResponseEntity<Resource> getThumbnail(@PathVariable("fileName") String fileName) {
        return imageService.getThumbnail(fileName);
    }
}
