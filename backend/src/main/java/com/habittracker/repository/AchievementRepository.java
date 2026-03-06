package com.habittracker.repository;

import com.habittracker.model.Achievement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AchievementRepository extends JpaRepository<Achievement, UUID> {
    List<Achievement> findByRequiredTypeAndRequiredValueLessThanEqual(String type, int value);
}
