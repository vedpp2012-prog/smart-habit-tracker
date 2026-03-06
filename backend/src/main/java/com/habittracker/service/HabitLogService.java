package com.habittracker.service;

import com.habittracker.model.HabitLog;
import com.habittracker.repository.HabitLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class HabitLogService {

    private final HabitLogRepository habitLogRepository;

    public List<HabitLog> getLogsByHabit(UUID habitId) {
        return habitLogRepository.findByHabitId(habitId);
    }

    public List<HabitLog> getLogsForUserThisWeek(UUID userId) {
        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.minusDays(6);
        return habitLogRepository.findByUserIdAndCompletedDateBetween(userId, weekStart, today);
    }

    public List<HabitLog> getLogsByUser(UUID userId) {
        return habitLogRepository.findByUserId(userId);
    }

    /**
     * Marks a habit as complete for today (prevents duplicates).
     * Returns the created log or empty if already completed today.
     */
    @Transactional
    public Optional<HabitLog> completeHabit(UUID habitId, UUID userId, String notes) {
        LocalDate today = LocalDate.now();
        Optional<HabitLog> existing = habitLogRepository.findByHabitIdAndCompletedDate(habitId, today);

        if (existing.isPresent()) {
            return Optional.empty(); // Already completed today
        }

        HabitLog log = new HabitLog();
        log.setHabitId(habitId);
        log.setUserId(userId);
        log.setCompletedDate(today);
        log.setNotes(notes);

        return Optional.of(habitLogRepository.save(log));
    }

    public long getTotalCompletionsByUser(UUID userId) {
        return habitLogRepository.countByUserId(userId);
    }

    public boolean isCompletedToday(UUID habitId) {
        return habitLogRepository.findByHabitIdAndCompletedDate(habitId, LocalDate.now()).isPresent();
    }
}
