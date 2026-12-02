package ru.ponyashov.employee_achievements.service;

import org.springframework.transaction.annotation.Transactional;
import ru.ponyashov.employee_achievements.dto.journal.JournalDtos;

import java.time.LocalDate;

public interface JournalRecordService {
    @Transactional(readOnly = true)
    JournalDtos.JournalRecordsPageDto getRecords(Long journalId, LocalDate from, LocalDate to, int page, int size);

    @Transactional
    JournalDtos.JournalRecordDto createRecord(Long journalId, JournalDtos.JournalRecordUpsertDto dto);

    @Transactional
    JournalDtos.JournalRecordDto updateRecord(Long recordId, JournalDtos.JournalRecordUpsertDto dto);

    @Transactional
    void deleteRecord(Long recordId);

    @Transactional
    JournalDtos.JournalRecordDto approveRecord(Long recordId);
}
