package ru.ponyashov.employee_achievements.service;

import org.springframework.transaction.annotation.Transactional;
import ru.ponyashov.employee_achievements.dto.journal.JournalDtos;

import java.util.List;

public interface JournalMetaService {
    @Transactional(readOnly = true)
    List<JournalDtos.JournalMetaDto> getJournals();

    @Transactional
    JournalDtos.JournalMetaDto saveJournal(Long id, JournalDtos.JournalUpsertRequestDto dto);

    @Transactional
    void deleteJournal(Long id);
}
