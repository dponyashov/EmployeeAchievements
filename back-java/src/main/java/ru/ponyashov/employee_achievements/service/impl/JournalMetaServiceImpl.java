package ru.ponyashov.employee_achievements.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.ponyashov.employee_achievements.dto.journal.JournalDtos.JournalMetaDto;
import ru.ponyashov.employee_achievements.dto.journal.JournalDtos.JournalUpsertRequestDto;
import ru.ponyashov.employee_achievements.entity.journal.JournalEntity;
import ru.ponyashov.employee_achievements.mapper.JournalMapper;
import ru.ponyashov.employee_achievements.repository.journal.JournalRepository;
import ru.ponyashov.employee_achievements.service.JournalAccessHelper;
import ru.ponyashov.employee_achievements.service.JournalMetaService;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class JournalMetaServiceImpl implements JournalMetaService {

    private final JournalRepository journalRepository;
    private final JournalMapper journalMapper;
    private final JournalAccessHelper accessHelper;

    @Transactional(readOnly = true)
    @Override
    public List<JournalMetaDto> getJournals() {
        List<JournalEntity> list = accessHelper.canManageJournals()
                ? journalRepository.findAllByOrderByTitleAscIdAsc()
                : journalRepository.findAllByIsActiveTrueOrderByTitleAscIdAsc();
        return list.stream().map(journalMapper::toMetaDto).toList();
    }

    @Transactional
    @Override
    public JournalMetaDto saveJournal(Long id, JournalUpsertRequestDto dto) {
        if (dto.getCode() == null || dto.getCode().isBlank()) {
            throw new RuntimeException("Укажите код (тип) журнала");
        }
        if (dto.getTitle() == null || dto.getTitle().isBlank()) {
            throw new RuntimeException("Укажите наименование журнала");
        }

        String normalizedCode = dto.getCode().trim();
        journalRepository.findByCodeIgnoreCase(normalizedCode).ifPresent(existing -> {
            if (id == null || !existing.getId().equals(id)) {
                throw new RuntimeException("Журнал с типом '" + normalizedCode + "' уже существует");
            }
        });

        JournalEntity entity = (id == null)
                ? new JournalEntity()
                : journalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Журнал не найден"));

        entity.setCode(normalizedCode);
        entity.setTitle(dto.getTitle().trim());
        entity.setDescription(dto.getDescription());
        entity.setRequiresApproval(Boolean.TRUE.equals(dto.getRequiresApproval()));
        entity.setIsActive(dto.getIsActive() == null || Boolean.TRUE.equals(dto.getIsActive()));
        entity.setFieldsSchemaJson(journalMapper.writeFieldsJson(dto.getFields()));
        entity.setUpdatedAt(LocalDateTime.now());

        return journalMapper.toMetaDto(journalRepository.save(entity));
    }

    @Transactional
    @Override
    public void deleteJournal(Long id) {
        journalRepository.deleteById(id);
    }
}
