package ru.ponyashov.employee_achievements.repository.journal;

import org.springframework.data.jpa.repository.JpaRepository;
import ru.ponyashov.employee_achievements.entity.journal.JournalEntity;
import java.util.List;
import java.util.Optional;

public interface JournalRepository extends JpaRepository<JournalEntity, Long> {
    List<JournalEntity> findAllByOrderByTitleAscIdAsc();
    List<JournalEntity> findAllByIsActiveTrueOrderByTitleAscIdAsc();
    Optional<JournalEntity> findByCodeIgnoreCase(String code);
}
