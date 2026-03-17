// src/store/image/types.ts

export interface Image {
    id: number;
    originalName: string;
    storedName: string;
    filePath: string;
    fileSize: number;
    fileType: string;
    createdAt: string;
}

export interface ImageState {
    images: Image[];
    loading: boolean;
    error: string | null;
}
