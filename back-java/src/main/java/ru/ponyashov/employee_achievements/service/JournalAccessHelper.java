package ru.ponyashov.employee_achievements.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import ru.ponyashov.employee_achievements.entity.ProfileEntity;
import ru.ponyashov.employee_achievements.entity.journal.JournalRecordEntity;

import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class JournalAccessHelper {

    private final UserService userService;

    public Set<String> getCurrentRoles() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return Set.of();
        Set<String> roles = new HashSet<>();
        auth.getAuthorities().forEach(a -> roles.add(a.getAuthority()));
        return roles;
    }

    public boolean canManageJournals() {
        Set<String> roles = getCurrentRoles();
        return roles.contains("ROLE_ADMIN") || roles.contains("ROLE_SERVICE");
    }

    public boolean hasApproverRole() {
        Set<String> roles = getCurrentRoles();
        return roles.contains("ROLE_DEPARTMENT_ALL")
                || roles.contains("ROLE_SUPERVISOR")
                || roles.contains("ROLE_ADMIN");
    }

    public ProfileEntity getCurrentProfile() {
        var user = userService.getCurrentUser();
        if (user == null || user.getProfile() == null) {
            throw new RuntimeException("У текущего пользователя не заполнен профиль сотрудника");
        }
        return user.getProfile();
    }

    public boolean canModifyRecord(JournalRecordEntity record, ProfileEntity currentProfile) {
        if (Boolean.TRUE.equals(record.getIsApproved())) {
            return hasApproverRole();
        }
        return Objects.equals(record.getAuthorProfile().getId(), currentProfile.getId())
                || getCurrentRoles().contains("ROLE_ADMIN");
    }
}
