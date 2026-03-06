package com.habittracker.controller;

import com.habittracker.model.Habit;
import com.habittracker.service.HabitService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/habits")
@RequiredArgsConstructor
public class HabitController {

    private final HabitService habitService;

    @GetMapping
    public ResponseEntity<List<Habit>> getHabits(Authentication auth) {
        UUID userId = UUID.fromString(auth.getName());
        return ResponseEntity.ok(habitService.getActiveHabitsByUser(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Habit> getHabit(@PathVariable UUID id, Authentication auth) {
        return habitService.getHabitById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Habit> createHabit(@Valid @RequestBody Habit habit, Authentication auth) {
        UUID userId = UUID.fromString(auth.getName());
        habit.setUserId(userId);
        Habit saved = habitService.createHabit(habit);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Habit> updateHabit(@PathVariable UUID id,
                                              @Valid @RequestBody Habit habit,
                                              Authentication auth) {
        UUID userId = UUID.fromString(auth.getName());
        try {
            Habit updated = habitService.updateHabit(id, habit, userId);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteHabit(@PathVariable UUID id, Authentication auth) {
        UUID userId = UUID.fromString(auth.getName());
        try {
            habitService.deleteHabit(id, userId);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("OK");
    }
}
