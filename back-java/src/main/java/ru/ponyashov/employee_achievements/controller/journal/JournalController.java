package ru.ponyashov.employee_achievements.controller.journal;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import ru.ponyashov.employee_achievements.dto.journal.JournalDtos.*;
import ru.ponyashov.employee_achievements.service.JournalMetaService;
import ru.ponyashov.employee_achievements.service.JournalRecordService;

import java.time.LocalDate;
import java.util.List;

@RestController
@Tag(name = "Ведение журналов", description = "Настройка метаданных журналов, ведение записей и согласование")
@RequiredArgsConstructor
//@RequestMapping("/journals")
public class JournalController {

    private final JournalMetaService journalMetaService;
    private final JournalRecordService journalRecordService;

    // --- Метаданные и настройки журналов ---

    @GetMapping
    @PreAuthorize("hasAnyRole('USER', 'SUPERVISOR', 'DEPARTMENT_ALL', 'ADMIN')")
    public ResponseEntity<List<JournalMetaDto>> getJournals() {
        return ResponseEntity.ok(journalMetaService.getJournals());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERVISOR', 'DEPARTMENT_ALL')")
    public ResponseEntity<JournalMetaDto> createJournal(
            @Valid @RequestBody JournalUpsertRequestDto dto
    ) {
        return ResponseEntity.ok(journalMetaService.saveJournal(null, dto));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERVISOR', 'DEPARTMENT_ALL')")
    public ResponseEntity<JournalMetaDto> updateJournal(
            @PathVariable("id") Long id,
            @Valid @RequestBody JournalUpsertRequestDto dto
    ) {
        return ResponseEntity.ok(journalMetaService.saveJournal(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SERVICE', 'ADMIN', 'SUPERVISOR', 'DEPARTMENT_ALL')")
    public ResponseEntity<Boolean> deleteJournal(@PathVariable("id") Long id) {
        journalMetaService.deleteJournal(id);
        return ResponseEntity.ok(true);
    }

    // --- Записи журналов и согласование ---

    @GetMapping("/{journalId}/records")
    @PreAuthorize("hasAnyRole('USER', 'SUPERVISOR', 'DEPARTMENT_ALL', 'ADMIN')")
    public ResponseEntity<JournalRecordsPageDto> getRecords(
            @PathVariable("journalId") Long journalId,
            @RequestParam(value = "from", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(value = "to", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(journalRecordService.getRecords(journalId, from, to, page, size));
    }

    @PostMapping("/{journalId}/records")
    @PreAuthorize("hasAnyRole('USER', 'SUPERVISOR', 'DEPARTMENT_ALL', 'ADMIN')")
    public ResponseEntity<JournalRecordDto> createRecord(
            @PathVariable("journalId") Long journalId,
            @Valid @RequestBody JournalRecordUpsertDto dto
    ) {
        return ResponseEntity.ok(journalRecordService.createRecord(journalId, dto));
    }

    @PutMapping("/records/{recordId}")
    @PreAuthorize("hasAnyRole('USER', 'SUPERVISOR', 'DEPARTMENT_ALL', 'ADMIN')")
    public ResponseEntity<JournalRecordDto> updateRecord(
            @PathVariable("recordId") Long recordId,
            @Valid @RequestBody JournalRecordUpsertDto dto
    ) {
        return ResponseEntity.ok(journalRecordService.updateRecord(recordId, dto));
    }

    @DeleteMapping("/records/{recordId}")
    @PreAuthorize("hasAnyRole('USER', 'SUPERVISOR', 'DEPARTMENT_ALL', 'ADMIN')")
    public ResponseEntity<Boolean> deleteRecord(@PathVariable("recordId") Long recordId) {
        journalRecordService.deleteRecord(recordId);
        return ResponseEntity.ok(true);
    }

    @PostMapping("/records/{recordId}/approve")
    @PreAuthorize("hasAnyRole('DEPARTMENT_ALL', 'SUPERVISOR', 'ADMIN')")
    public ResponseEntity<JournalRecordDto> approveRecord(@PathVariable("recordId") Long recordId) {
        return ResponseEntity.ok(journalRecordService.approveRecord(recordId));
    }
}
