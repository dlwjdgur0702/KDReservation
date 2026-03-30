// main_view/src/components/common/BaseForm.jsx

import { useForm } from "react-hook-form";
import { useEffect } from "react";
import LabelTextInput from "@/components/common/input/LabelTextInput";
import OutlineButton from "./button/OutlineButton";
import { Icons } from "../common";

/**
 * 필드 구성 예시:
 * {
 *   name: 'title',
 *   label: '제목',
 *   type: 'text',      // text | number | email | tel | date | file | select | checkbox
 *   required: true,
 *   placeholder: '입력하세요',
 *   validation: { required: '필수 항목입니다' },
 *   accept: 'image/*',   // type이 file일 때만 사용
 *   options: [{ value: 'v1', label: '옵션1' }]  // type이 select일 때만 사용
 * }
 */

const BaseForm = ({
    fields = [],
    initialData,
    onSubmit,
    onCancel,
    isLoading = false,
    submitText = "확인",
    cancelText = "취소",
    externalMethods
}) => {

    const internalMethods = useForm({
        defaultValues: initialData || {},
    });

    // 2. 외부에서 넘겨준 methods가 있으면 그걸 최우선으로 사용
    const methods = externalMethods || internalMethods;

    // 3. initialData가 변경되면 폼 리셋
    useEffect(() => {
        if (initialData) {
            methods.reset(initialData);
        }
    }, [initialData, methods]);

    // 4. 필드 등록 및 에러 처리에 필요한 함수들 추출
    const {
        register,
        handleSubmit,
        formState: { errors },
        setError,
        clearErrors
    } = methods;

    const onFormSubmit = async (data) => {
        try {
            clearErrors();
            await onSubmit(data);
        } catch (err) {
            setError("root", {
                type: "manual",
                message: err.message || "요청에 실패했습니다",
            });
        }
    };

    const renderField = (field) => {
        const { name, type = "text" } = field;

        // file 타입은 별도 처리
        if (type === "file") {
            return (
                <div key={name}>
                    <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                        {field.label}
                        {field.required && (
                            <span className="text-primary">*</span>
                        )}
                    </label>
                    <input
                        type="file"
                        accept={field.accept}
                        {...register(name, field.validation)}
                        className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary file:text-white hover:file:bg-primary-hover focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                    {errors[name] && (
                        <p className="mt-1 text-sm text-red-400">
                            {errors[name].message}
                        </p>
                    )}
                </div>
            );
        }

        if (type === "checkbox") {
            const isChecked = methods.watch(name);

            return (
                <div key={name} className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex items-center justify-between">
                    <div>
                        <label htmlFor={name} className="font-bold text-white cursor-pointer">
                            {field.label}
                        </label>
                        {field.description && (
                            <p className="text-sm text-slate-500 mt-1">{field.description}</p>
                        )}
                    </div>
                    <input
                        id={name}
                        type="checkbox"
                        checked={!!isChecked}
                        disabled={field.disabled}
                        {...register(name, field.validation)}
                        onChange={(e) => {
                            const val = e.target.checked;
                            methods.setValue(name, val);
                            if (field.onChange) field.onChange(e);
                        }}
                        className="w-6 h-6 rounded bg-slate-800 border-slate-700 text-green-500 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                </div>
            );
        }

        if (type === "select") {
            return (
                <div key={name}>
                    {field.label != null && (
                        <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                            {field.label}
                            {field.required && (
                                <span className="text-primary">*</span>
                            )}
                        </label>
                    )}
                    <div className="relative">
                        <select
                            id={name}
                            disabled={field.disabled}
                            {...register(name, field.validation)}
                            className={`w-full bg-dark-bg/50 border rounded-xl px-4 py-3 text-white focus:ring-2 outline-none transition-all appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${errors[name]
                                ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                                : "border-dark-border focus:border-primary focus:ring-primary/20"
                            }`}
                        >
                            {field.options?.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">▼</span>
                    </div>
                    {errors[name] && (
                        <p className="mt-1 text-sm text-red-400">
                            {errors[name].message}
                        </p>
                    )}
                </div>
            );
        }

        // 그 외 타입은 LabelTextInput 사용
       return (
    <LabelTextInput
        key={name}
        label={field.label}
        type={type}
        required={field.required}
        placeholder={field.placeholder}
        error={errors[name]?.message}
        disabled={field.disabled} // 👈 추가
        {...register(name, field.validation)}
    />
);
    };

    return (
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
            {/* 에러 메시지 */}
            {errors.root && (
                <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <p className="text-red-400 text-sm">
                        {errors.root.message}
                    </p>
                </div>
            )}

            {/* 필드 영역 */}
            <div className="space-y-5">{fields.map(renderField)}</div>

            {/* 버튼 그룹 */}
            <div className="flex justify-end gap-3 pt-2">
                {onCancel && (
                    <OutlineButton
                        icon="x"
                        title={cancelText}
                        disabled={isLoading}
                        onClick={onCancel}
                    />
                )}
                <button
                    type="submit"
                    disabled={isLoading}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary-hover text-white rounded-xl hover:shadow-lg hover:shadow-primary/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                    {isLoading ? (
                        <>
                            <Icons.loading />
                            <span>저장 중...</span>
                        </>
                    ) : (
                        <>
                            <Icons.check />
                            <span>{submitText}</span>
                        </>
                    )}
                </button>
            </div>
        </form>
    );
};

export default BaseForm;
