package com.habittracker.service;

import com.habittracker.model.Achievement;
import com.habittracker.model.UserAchievement;
import com.habittracker.repository.AchievementRepository;
import com.habittracker.repository.UserAchievementRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AchievementService {

    private final AchievementRepository achievementRepository;
    private final UserAchievementRepository userAchievementRepository;

    public List<UserAchievement> getUserAchievements(UUID userId) {
        return userAchievementRepository.findByUserId(userId);
    }

    public List<Achievement> getAllAchievements() {
        return achievementRepository.findAll();
    }

    /**
     * Checks and unlocks any newly-earned achievements based on current streak and total completions.
     * Called after every habit completion.
     */
    @Transactional
    public List<UserAchievement> checkAndUnlockAchievements(UUID userId, int currentStreak, long totalCompletions) {
        List<UserAchievement> newlyUnlocked = new ArrayList<>();

        // Check streak-based achievements
        List<Achievement> streakAchievements = achievementRepository
                .findByRequiredTypeAndRequiredValueLessThanEqual("streak", currentStreak);

        for (Achievement achievement : streakAchievements) {
            if (!userAchievementRepository.existsByUserIdAndAchievementId(userId, achievement.getId())) {
                UserAchievement ua = new UserAchievement();
                ua.setUserId(userId);
                ua.setAchievementId(achievement.getId());
                newlyUnlocked.add(userAchievementRepository.save(ua));
                log.info("Achievement unlocked: {} for user {}", achievement.getName(), userId);
            }
        }

        // Check completion-count-based achievements
        List<Achievement> completionAchievements = achievementRepository
                .findByRequiredTypeAndRequiredValueLessThanEqual("completions", (int) totalCompletions);

        for (Achievement achievement : completionAchievements) {
            if (!userAchievementRepository.existsByUserIdAndAchievementId(userId, achievement.getId())) {
                UserAchievement ua = new UserAchievement();
                ua.setUserId(userId);
                ua.setAchievementId(achievement.getId());
                newlyUnlocked.add(userAchievementRepository.save(ua));
                log.info("Achievement unlocked: {} for user {}", achievement.getName(), userId);
            }
        }

        return newlyUnlocked;
    }
}
