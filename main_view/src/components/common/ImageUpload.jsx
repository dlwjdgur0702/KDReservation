// src/components/common/ImageUpload.jsx

import { useState, useRef } from "react";
import { PhotoIcon, XMarkIcon } from "@heroicons/react/24/outline";

const ImageUpload = ({
    label = "이미지",
    currentImage = null,
    onImageChange,
    onImageRemove,
    accept = "image/*",
    maxSize = 5 * 1024 * 1024, // 5MB
    error = null,
    disabled = false,
    showPreview = true,
    className = "",
}) => {
    const [preview, setPreview] = useState(currentImage);
    const [fileError, setFileError] = useState(null);
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // 파일 크기 검증
        if (file.size > maxSize) {
            const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(1);
            setFileError(`파일 크기는 ${maxSizeMB}MB 이하여야 합니다`);
            return;
        }

        // 파일 타입 검증
        if (!file.type.startsWith("image/")) {
            setFileError("이미지 파일만 업로드 가능합니다");
            return;
        }

        setFileError(null);

        // 미리보기 생성
        if (showPreview) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }

        onImageChange?.(file);
    };

    const handleRemove = () => {
        setPreview(null);
        setFileError(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
        onImageRemove?.();
    };

    const handleClick = () => {
        if (!disabled) {
            fileInputRef.current?.click();
        }
    };

    const displayError = error || fileError;

    return (
        <div className={`space-y-2 ${className}`}>
            {label && (
                <label className="block text-sm font-medium text-gray-300">
                    {label}
                </label>
            )}

            <div className="flex items-center gap-4">
                {/* 이미지 미리보기 또는 플레이스홀더 */}
                <div
                    onClick={handleClick}
                    className={`
                        relative w-24 h-24 rounded-lg border-2 border-dashed
                        flex items-center justify-center cursor-pointer
                        overflow-hidden bg-slate-700/50
                        ${disabled ? "opacity-50 cursor-not-allowed" : "hover:border-blue-400"}
                        ${displayError ? "border-red-400" : "border-gray-600"}
                    `}
                >
                    {preview ? (
                        <img
                            src={preview}
                            alt="Preview"
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <PhotoIcon className="w-8 h-8 text-gray-400" />
                    )}
                </div>

                {/* 버튼 그룹 */}
                <div className="flex flex-col gap-2">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept={accept}
                        onChange={handleFileChange}
                        className="hidden"
                        disabled={disabled}
                    />

                    <button
                        type="button"
                        onClick={handleClick}
                        disabled={disabled}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        {preview ? "변경" : "이미지 선택"}
                    </button>

                    {preview && (
                        <button
                            type="button"
                            onClick={handleRemove}
                            disabled={disabled}
                            className="px-4 py-2 text-sm font-medium text-red-400 bg-slate-700 rounded-lg hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <XMarkIcon className="w-4 h-4 inline mr-1" />
                            삭제
                        </button>
                    )}
                </div>
            </div>

            {/* 에러 메시지 */}
            {displayError && (
                <p className="text-sm text-red-400">{displayError}</p>
            )}
        </div>
    );
};

export default ImageUpload;
