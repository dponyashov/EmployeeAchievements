package ru.ponyashov.employee_achievements.repository.journal;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import ru.ponyashov.employee_achievements.entity.journal.JournalRecordEntity;
import java.time.LocalDate;
import java.util.List;

public interface JournalRecordRepository extends JpaRepository<JournalRecordEntity, Long> {
    Page<JournalRecordEntity> findAllByJournalIdAndRecordDateBetweenOrderByRecordDateDescIdDesc(
            Long journalId, LocalDate from, LocalDate to, Pageable pageable);

    List<JournalRecordEntity> findAllByJournalIdAndRecordDateBetweenOrderByRecordDateDescIdDesc(
            Long journalId, LocalDate from, LocalDate to);
}
