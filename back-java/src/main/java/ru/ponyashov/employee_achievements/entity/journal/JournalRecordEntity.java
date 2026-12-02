package ru.ponyashov.employee_achievements.entity.journal;

import jakarta.persistence.*;
import lombok.*;
import ru.ponyashov.employee_achievements.entity.ProfileEntity;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "t_journal_records", schema = "public")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class JournalRecordEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "journal_id", nullable = false)
    private JournalEntity journal;

    @Column(name = "record_date", nullable = false)
    private LocalDate recordDate;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "author_profile_id", nullable = false)
    private ProfileEntity authorProfile;

    @Builder.Default
    @Column(name = "data_json", nullable = false, columnDefinition = "TEXT")
    private String dataJson = "{}";

    @Builder.Default
    @Column(name = "is_approved", nullable = false)
    private Boolean isApproved = false;

    @Builder.Default
    @Column(name = "approvers_json", nullable = false, columnDefinition = "TEXT")
    private String approversJson = "[]";

    @Builder.Default
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();
}
