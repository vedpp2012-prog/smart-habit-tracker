package com.habittracker.service;

import com.habittracker.model.Streak;
import com.habittracker.repository.StreakRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class StreakService {

    private final StreakRepository streakRepository;

    public List<Streak> getStreaksByUser(UUID userId) {
        return streakRepository.findByUserId(userId);
    }

    /**
     * Updates streak after a habit completion.
     * Returns the updated streak (or creates one if not existing).
     */
    @Transactional
    public Streak updateStreak(UUID habitId, UUID userId) {
        Streak streak = streakRepository.findByHabitId(habitId)
                .orElseGet(() -> {
                    Streak s = new Streak();
                    s.setHabitId(habitId);
                    s.setUserId(userId);
                    s.setCurrentStreak(0);
                    s.setLongestStreak(0);
                    return s;
                });

        LocalDate today = LocalDate.now();
        LocalDate lastCompleted = streak.getLastCompletedDate();

        if (lastCompleted == null) {
            // First completion ever
            streak.setCurrentStreak(1);
        } else if (lastCompleted.equals(today.minusDays(1))) {
            // Consecutive day — extend streak
            streak.setCurrentStreak(streak.getCurrentStreak() + 1);
        } else if (lastCompleted.equals(today)) {
            // Already completed today (shouldn't happen due to HabitLogService guard, but safety check)
            return streak;
        } else {
            // Streak broken — restart
            streak.setCurrentStreak(1);
        }

        // Update longest streak if applicable
        if (streak.getCurrentStreak() > streak.getLongestStreak()) {
            streak.setLongestStreak(streak.getCurrentStreak());
        }

        streak.setLastCompletedDate(today);
        return streakRepository.save(streak);
    }

    public int getMaxCurrentStreak(UUID userId) {
        return streakRepository.findByUserId(userId).stream()
                .mapToInt(Streak::getCurrentStreak)
                .max()
                .orElse(0);
    }
}
