package ru.ponyashov.employee_achievements.dto.journal;

import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class JournalDtos {

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class SelectOptionItem {
        private String value;
        private String label;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class SelectSourceMeta {
        private String mode; // "static" | "directory"
        private List<SelectOptionItem> options;
        private String endpoint;
        private String valueField;
        private String labelField;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class FieldValidationMeta {
        private Integer minLength;
        private Integer maxLength;
        private String pattern;
        private String patternMessage;
        private Double min;
        private Double max;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class JournalFieldMeta {
        private String key;
        private String label;
        private String dataType;   // "string" | "number" | "date" | "boolean"
        private String editorType; // "text" | "textarea" | "number" | "date" | "checkbox" | "select"
        private Boolean required;
        private FieldValidationMeta validation;
        private SelectSourceMeta selectSource;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class JournalMetaDto {
        private Long id;
        private String code;
        private String title;
        private String description;
        private Boolean requiresApproval;
        private Boolean isActive;
        private List<JournalFieldMeta> fields;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class JournalUpsertRequestDto {
        private String code;
        private String title;
        private String description;
        private Boolean requiresApproval;
        private Boolean isActive;
        private List<JournalFieldMeta> fields;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class ApproverInfoDto {
        private Long profileId;
        private String fullName;
        private LocalDateTime approvedAt;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class JournalRecordDto {
        private Long id;
        private Long journalId;
        private LocalDate recordDate;
        private Long authorProfileId;
        private String authorFullName;
        private Map<String, Object> data;
        private Boolean isApproved;
        private List<ApproverInfoDto> approvers;
        private Boolean canEdit;
        private Boolean canDelete;
        private Boolean canApprove;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class JournalRecordUpsertDto {
        private LocalDate recordDate;
        private Map<String, Object> data;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class JournalRecordsPageDto {
        private List<JournalRecordDto> content;
        private int page;
        private int size;
        private long totalElements;
        private int totalPages;
    }
}
