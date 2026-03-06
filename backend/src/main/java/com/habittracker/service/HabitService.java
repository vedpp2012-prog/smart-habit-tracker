package com.habittracker.service;

import com.habittracker.model.Habit;
import com.habittracker.repository.HabitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class HabitService {

    private final HabitRepository habitRepository;

    public List<Habit> getActiveHabitsByUser(UUID userId) {
        return habitRepository.findByUserIdAndIsActiveTrue(userId);
    }

    public List<Habit> getAllHabitsByUser(UUID userId) {
        return habitRepository.findByUserId(userId);
    }

    public Optional<Habit> getHabitById(UUID id) {
        return habitRepository.findById(id);
    }

    @Transactional
    public Habit createHabit(Habit habit) {
        return habitRepository.save(habit);
    }

    @Transactional
    public Habit updateHabit(UUID id, Habit updatedHabit, UUID userId) {
        Habit habit = habitRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Habit not found with id: " + id));

        if (!habit.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized: you don't own this habit");
        }

        habit.setTitle(updatedHabit.getTitle());
        habit.setDescription(updatedHabit.getDescription());
        habit.setFrequency(updatedHabit.getFrequency());
        habit.setStartDate(updatedHabit.getStartDate());

        return habitRepository.save(habit);
    }

    @Transactional
    public void deleteHabit(UUID id, UUID userId) {
        Habit habit = habitRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Habit not found with id: " + id));

        if (!habit.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized: you don't own this habit");
        }

        habit.setIsActive(false);
        habitRepository.save(habit);
    }
}
