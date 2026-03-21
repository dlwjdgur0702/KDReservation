package com.team_tree.urmole.domain.common.model;

import java.time.LocalDateTime;

import com.team_tree.urmole.infrastructure.persistence.entity.ImageEntity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Image {
    private Long id;
    private String originalFileName;
    private String storedName;
    private String url;
    private Long size;

    @Builder.Default
    private final LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    private final LocalDateTime updatedAt = LocalDateTime.now();

    public ImageEntity toEntity() {
        if (id == null) {
            return null;
        }
        return ImageEntity.builder()
                .id(id)
                .originalFileName(originalFileName)
                .storedName(storedName)
                .url(url)
                .size(size)
                .createdAt(createdAt)
                .updatedAt(updatedAt)
                .build();
    }

    public static Image fromEntity(ImageEntity entity) {
        if (entity == null) {
            return null;
        }

        return Image.builder()
                .id(entity.getId())
                .originalFileName(entity.getOriginalFileName())
                .storedName(entity.getStoredName())
                .url(entity.getUrl())
                .size(entity.getSize())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
