// src/store/image/types.ts

export interface Image {
    id: number;
    originalName: string;
    storedName: string;
    url: string;
    size: number;
    createdAt: string;
}

export interface ImageState {
    images: Image[];
    loading: boolean;
    error: string | null;
}
