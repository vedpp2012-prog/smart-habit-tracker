package com.habittracker.repository;

import com.habittracker.model.HabitLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface HabitLogRepository extends JpaRepository<HabitLog, UUID> {
    List<HabitLog> findByHabitId(UUID habitId);
    List<HabitLog> findByUserId(UUID userId);
    Optional<HabitLog> findByHabitIdAndCompletedDate(UUID habitId, LocalDate completedDate);
    List<HabitLog> findByUserIdAndCompletedDateBetween(UUID userId, LocalDate start, LocalDate end);

    @Query("SELECT COUNT(h) FROM HabitLog h WHERE h.userId = :userId")
    long countByUserId(UUID userId);
}
