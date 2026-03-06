package com.habittracker.service;

import com.habittracker.model.UserPoints;
import com.habittracker.repository.UserPointsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PointsService {

    private static final int XP_PER_COMPLETION = 10;
    // Level thresholds: level = floor(sqrt(totalPoints / 100)) + 1
    // Approx: level 1 = 0-99, level 2 = 100-399, level 3 = 400-899, etc.

    private final UserPointsRepository userPointsRepository;

    public Optional<UserPoints> getPointsByUser(UUID userId) {
        return userPointsRepository.findById(userId);
    }

    /**
     * Awards XP for completing a habit and recomputes level.
     */
    @Transactional
    public UserPoints awardPoints(UUID userId) {
        UserPoints points = userPointsRepository.findById(userId)
                .orElseGet(() -> {
                    UserPoints p = new UserPoints();
                    p.setUserId(userId);
                    p.setTotalPoints(0);
                    p.setLevel(1);
                    return p;
                });

        points.setTotalPoints(points.getTotalPoints() + XP_PER_COMPLETION);
        points.setLevel(calculateLevel(points.getTotalPoints()));

        return userPointsRepository.save(points);
    }

    public int calculateLevel(int totalPoints) {
        // Level increases every 100 points, gaining one level per 100
        // Level 1: 0–99, Level 2: 100–199, etc.
        return (totalPoints / 100) + 1;
    }
}
