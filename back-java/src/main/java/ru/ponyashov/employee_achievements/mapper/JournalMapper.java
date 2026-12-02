package ru.ponyashov.employee_achievements.mapper;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;
import ru.ponyashov.employee_achievements.dto.journal.JournalDtos.*;
import ru.ponyashov.employee_achievements.entity.ProfileEntity;
import ru.ponyashov.employee_achievements.entity.journal.JournalEntity;
import ru.ponyashov.employee_achievements.entity.journal.JournalRecordEntity;

import java.util.List;
import java.util.Map;
import java.util.Objects;

@Component
public class JournalMapper {

    private final ObjectMapper objectMapper = new ObjectMapper().findAndRegisterModules();

    public JournalMetaDto toMetaDto(JournalEntity e) {
        return JournalMetaDto.builder()
                .id(e.getId())
                .code(e.getCode())
                .title(e.getTitle())
                .description(e.getDescription())
                .requiresApproval(e.getRequiresApproval())
                .isActive(e.getIsActive())
                .fields(readFields(e.getFieldsSchemaJson()))
                .build();
    }

    public JournalRecordDto toRecordDto(
            JournalRecordEntity r,
            JournalEntity journal,
            ProfileEntity currentProfile,
            boolean canModify,
            boolean hasApproverRole
    ) {
        ProfileEntity author = r.getAuthorProfile();
        String authorName = (author.getLastName() + " " + author.getFirstName()).trim();
        List<ApproverInfoDto> approvers = readApprovers(r.getApproversJson());

        boolean alreadyApprovedByMe = approvers.stream()
                .anyMatch(a -> Objects.equals(a.getProfileId(), currentProfile.getId()));
        boolean canApprove = Boolean.TRUE.equals(journal.getRequiresApproval())
                && hasApproverRole
                && !alreadyApprovedByMe;

        return JournalRecordDto.builder()
                .id(r.getId())
                .journalId(journal.getId())
                .recordDate(r.getRecordDate())
                .authorProfileId(author.getId())
                .authorFullName(authorName)
                .data(readMap(r.getDataJson()))
                .isApproved(r.getIsApproved())
                .approvers(approvers)
                .canEdit(canModify)
                .canDelete(canModify)
                .canApprove(canApprove)
                .createdAt(r.getCreatedAt())
                .updatedAt(r.getUpdatedAt())
                .build();
    }

    public List<JournalFieldMeta> readFields(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    public String writeFieldsJson(List<JournalFieldMeta> fields) {
        try {
            return objectMapper.writeValueAsString(fields != null ? fields : List.of());
        } catch (Exception e) {
            throw new RuntimeException("Ошибка сохранения метаданных полей журнала", e);
        }
    }

    public Map<String, Object> readMap(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return Map.of();
        }
    }

    public String writeMapJson(Map<String, Object> map) {
        try {
            return objectMapper.writeValueAsString(map != null ? map : Map.of());
        } catch (Exception e) {
            return "{}";
        }
    }

    public List<ApproverInfoDto> readApprovers(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    public String writeApproversJson(List<ApproverInfoDto> list) {
        try {
            return objectMapper.writeValueAsString(list != null ? list : List.of());
        } catch (Exception e) {
            return "[]";
        }
    }
}
