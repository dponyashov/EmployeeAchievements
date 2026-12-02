package ru.ponyashov.employee_achievements.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.ponyashov.employee_achievements.dto.journal.JournalDtos.*;
import ru.ponyashov.employee_achievements.entity.ProfileEntity;
import ru.ponyashov.employee_achievements.entity.journal.JournalEntity;
import ru.ponyashov.employee_achievements.entity.journal.JournalRecordEntity;
import ru.ponyashov.employee_achievements.mapper.JournalMapper;
import ru.ponyashov.employee_achievements.repository.journal.JournalRecordRepository;
import ru.ponyashov.employee_achievements.repository.journal.JournalRepository;
import ru.ponyashov.employee_achievements.service.JournalAccessHelper;
import ru.ponyashov.employee_achievements.service.JournalRecordService;
import ru.ponyashov.employee_achievements.service.JournalRecordValidator;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class JournalRecordServiceImpl implements JournalRecordService {

    private final JournalRepository journalRepository;
    private final JournalRecordRepository recordRepository;
    private final JournalMapper journalMapper;
    private final JournalRecordValidator recordValidator;
    private final JournalAccessHelper accessHelper;

    private JournalRecordDto mapRecord(JournalRecordEntity r, JournalEntity journal, ProfileEntity currentProfile) {
        return journalMapper.toRecordDto(
                r,
                journal,
                currentProfile,
                accessHelper.canModifyRecord(r, currentProfile),
                accessHelper.hasApproverRole()
        );
    }

    @Transactional(readOnly = true)
    @Override
    public JournalRecordsPageDto getRecords(Long journalId, LocalDate from, LocalDate to, int page, int size) {
        JournalEntity journal = journalRepository.findById(journalId)
                .orElseThrow(() -> new RuntimeException("Журнал не найден"));
        ProfileEntity currentProfile = accessHelper.getCurrentProfile();

        LocalDate safeFrom = from != null ? from : LocalDate.now().minusMonths(1);
        LocalDate safeTo = to != null ? to : LocalDate.now();
        int safeSize = Math.min(5000, Math.max(1, size));

        Page<JournalRecordEntity> pageData = recordRepository
                .findAllByJournalIdAndRecordDateBetweenOrderByRecordDateDescIdDesc(
                        journalId, safeFrom, safeTo, PageRequest.of(Math.max(0, page), safeSize)
                );

        List<JournalRecordDto> dtos = pageData.getContent().stream()
                .map(r -> mapRecord(r, journal, currentProfile))
                .toList();

        return JournalRecordsPageDto.builder()
                .content(dtos)
                .page(pageData.getNumber())
                .size(pageData.getSize())
                .totalElements(pageData.getTotalElements())
                .totalPages(pageData.getTotalPages())
                .build();
    }

    @Transactional
    @Override
    public JournalRecordDto createRecord(Long journalId, JournalRecordUpsertDto dto) {
        JournalEntity journal = journalRepository.findById(journalId)
                .orElseThrow(() -> new RuntimeException("Журнал не найден"));
        ProfileEntity currentProfile = accessHelper.getCurrentProfile();

        recordValidator.validate(journal, dto.getData());

        JournalRecordEntity entity = JournalRecordEntity.builder()
                .journal(journal)
                .recordDate(dto.getRecordDate() != null ? dto.getRecordDate() : LocalDate.now())
                .authorProfile(currentProfile)
                .dataJson(journalMapper.writeMapJson(dto.getData()))
                .isApproved(false)
                .approversJson("[]")
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        return mapRecord(recordRepository.save(entity), journal, currentProfile);
    }

    @Transactional
    @Override
    public JournalRecordDto updateRecord(Long recordId, JournalRecordUpsertDto dto) {
        JournalRecordEntity entity = recordRepository.findById(recordId)
                .orElseThrow(() -> new RuntimeException("Запись журнала не найдена"));
        JournalEntity journal = entity.getJournal();
        ProfileEntity currentProfile = accessHelper.getCurrentProfile();

        if (!accessHelper.canModifyRecord(entity, currentProfile)) {
            throw new RuntimeException(Boolean.TRUE.equals(entity.getIsApproved())
                    ? "Запись согласована. Изменять её могут только согласующие руководители."
                    : "Редактировать запись может только её автор.");
        }

        recordValidator.validate(journal, dto.getData());

        if (dto.getRecordDate() != null) {
            entity.setRecordDate(dto.getRecordDate());
        }
        entity.setDataJson(journalMapper.writeMapJson(dto.getData()));
        entity.setUpdatedAt(LocalDateTime.now());

        return mapRecord(recordRepository.save(entity), journal, currentProfile);
    }

    @Transactional
    @Override
    public void deleteRecord(Long recordId) {
        JournalRecordEntity entity = recordRepository.findById(recordId)
                .orElseThrow(() -> new RuntimeException("Запись журнала не найдена"));
        ProfileEntity currentProfile = accessHelper.getCurrentProfile();

        if (!accessHelper.canModifyRecord(entity, currentProfile)) {
            throw new RuntimeException(Boolean.TRUE.equals(entity.getIsApproved())
                    ? "Запись согласована. Удалять её могут только согласующие руководители."
                    : "Удалить запись может только её автор.");
        }

        recordRepository.delete(entity);
    }

    @Transactional
    @Override
    public JournalRecordDto approveRecord(Long recordId) {
        JournalRecordEntity entity = recordRepository.findById(recordId)
                .orElseThrow(() -> new RuntimeException("Запись журнала не найдена"));
        JournalEntity journal = entity.getJournal();
        if (!Boolean.TRUE.equals(journal.getRequiresApproval())) {
            throw new RuntimeException("Для данного журнала согласование не требуется");
        }

        ProfileEntity currentProfile = accessHelper.getCurrentProfile();
        List<ApproverInfoDto> approvers = new ArrayList<>(journalMapper.readApprovers(entity.getApproversJson()));

        boolean alreadyApprovedByMe = approvers.stream()
                .anyMatch(a -> Objects.equals(a.getProfileId(), currentProfile.getId()));
        if (alreadyApprovedByMe) {
            throw new RuntimeException("Вы уже согласовали эту запись");
        }

        String fullName = (currentProfile.getLastName() + " " + currentProfile.getFirstName()).trim();
        approvers.add(ApproverInfoDto.builder()
                .profileId(currentProfile.getId())
                .fullName(fullName)
                .approvedAt(LocalDateTime.now())
                .build());

        entity.setIsApproved(true);
        entity.setApproversJson(journalMapper.writeApproversJson(approvers));
        entity.setUpdatedAt(LocalDateTime.now());

        return mapRecord(recordRepository.save(entity), journal, currentProfile);
    }
}
