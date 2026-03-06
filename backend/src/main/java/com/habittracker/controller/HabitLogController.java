package com.habittracker.controller;

import com.habittracker.model.HabitLog;
import com.habittracker.model.Streak;
import com.habittracker.model.UserAchievement;
import com.habittracker.model.UserPoints;
import com.habittracker.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/habits")
@RequiredArgsConstructor
public class HabitLogController {

    private final HabitLogService habitLogService;
    private final StreakService streakService;
    private final PointsService pointsService;
    private final AchievementService achievementService;

    /**
     * POST /api/habits/{id}/complete
     * Marks a habit as complete, updates streak, awards XP, checks achievements.
     */
    @PostMapping("/{habitId}/complete")
    public ResponseEntity<Map<String, Object>> completeHabit(
            @PathVariable UUID habitId,
            @RequestBody(required = false) Map<String, String> body,
            Authentication auth) {

        UUID userId = UUID.fromString(auth.getName());
        String notes = body != null ? body.get("notes") : null;

        Optional<HabitLog> logOpt = habitLogService.completeHabit(habitId, userId, notes);

        if (logOpt.isEmpty()) {
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Habit already completed today");
            response.put("alreadyCompleted", true);
            return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
        }

        // Update streak
        Streak streak = streakService.updateStreak(habitId, userId);

        // Award points
        UserPoints points = pointsService.awardPoints(userId);

        // Check achievements
        long totalCompletions = habitLogService.getTotalCompletionsByUser(userId);
        int maxStreak = streakService.getMaxCurrentStreak(userId);
        List<UserAchievement> newAchievements = achievementService
                .checkAndUnlockAchievements(userId, maxStreak, totalCompletions);

        Map<String, Object> response = new HashMap<>();
        response.put("log", logOpt.get());
        response.put("streak", streak);
        response.put("points", points);
        response.put("newAchievements", newAchievements);
        response.put("alreadyCompleted", false);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{habitId}/logs")
    public ResponseEntity<List<HabitLog>> getHabitLogs(@PathVariable UUID habitId, Authentication auth) {
        return ResponseEntity.ok(habitLogService.getLogsByHabit(habitId));
    }

    @GetMapping("/logs/week")
    public ResponseEntity<List<HabitLog>> getWeeklyLogs(Authentication auth) {
        UUID userId = UUID.fromString(auth.getName());
        return ResponseEntity.ok(habitLogService.getLogsForUserThisWeek(userId));
    }
}
