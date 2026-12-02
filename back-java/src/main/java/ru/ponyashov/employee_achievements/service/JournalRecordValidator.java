package ru.ponyashov.employee_achievements.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import ru.ponyashov.employee_achievements.dto.journal.JournalDtos.FieldValidationMeta;
import ru.ponyashov.employee_achievements.dto.journal.JournalDtos.JournalFieldMeta;
import ru.ponyashov.employee_achievements.entity.journal.JournalEntity;
import ru.ponyashov.employee_achievements.mapper.JournalMapper;

import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@Component
@RequiredArgsConstructor
public class JournalRecordValidator {

    private final JournalMapper journalMapper;

    public void validate(JournalEntity journal, Map<String, Object> data) {
        Map<String, Object> safeData = data != null ? data : Map.of();
        List<JournalFieldMeta> fields = journalMapper.readFields(journal.getFieldsSchemaJson());

        for (JournalFieldMeta f : fields) {
            Object rawVal = safeData.get(f.getKey());
            String strVal = rawVal == null ? "" : String.valueOf(rawVal).trim();

            if (Boolean.TRUE.equals(f.getRequired())) {
                if ("checkbox".equals(f.getEditorType())) {
                    if (!Boolean.TRUE.equals(rawVal) && !"true".equalsIgnoreCase(strVal)) {
                        throw new RuntimeException("Поле «" + f.getLabel() + "» обязательно должно быть отмечено");
                    }
                } else if (strVal.isEmpty()) {
                    throw new RuntimeException("Заполните обязательное поле «" + f.getLabel() + "»");
                }
            }

            if (strVal.isEmpty() || "select".equals(f.getEditorType()) || "checkbox".equals(f.getEditorType())) {
                continue;
            }

            FieldValidationMeta v = f.getValidation();
            if (v == null) continue;

            if (v.getMinLength() != null && strVal.length() < v.getMinLength()) {
                throw new RuntimeException("Поле «" + f.getLabel() + "»: минимальная длина " + v.getMinLength() + " симв.");
            }
            if (v.getMaxLength() != null && strVal.length() > v.getMaxLength()) {
                throw new RuntimeException("Поле «" + f.getLabel() + "»: максимальная длина " + v.getMaxLength() + " симв.");
            }
            if (v.getPattern() != null && !v.getPattern().isBlank() && !Pattern.matches(v.getPattern(), strVal)) {
                String msg = (v.getPatternMessage() != null && !v.getPatternMessage().isBlank())
                        ? v.getPatternMessage()
                        : "значение не соответствует формату";
                throw new RuntimeException("Поле «" + f.getLabel() + "»: " + msg);
            }
            if ("number".equals(f.getDataType()) || "number".equals(f.getEditorType())) {
                double num;
                try {
                    num = Double.parseDouble(strVal.replace(',', '.'));
                } catch (NumberFormatException e) {
                    throw new RuntimeException("Поле «" + f.getLabel() + "» должно содержать число");
                }
                if (v.getMin() != null && num < v.getMin()) {
                    throw new RuntimeException("Поле «" + f.getLabel() + "»: минимальное значение " + v.getMin());
                }
                if (v.getMax() != null && num > v.getMax()) {
                    throw new RuntimeException("Поле «" + f.getLabel() + "»: максимальное значение " + v.getMax());
                }
            }
        }
    }
}
