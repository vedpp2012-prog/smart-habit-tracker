package com.habittracker.controller;

import com.habittracker.model.UserPoints;
import com.habittracker.service.PointsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/points")
@RequiredArgsConstructor
public class PointsController {

    private final PointsService pointsService;

    @GetMapping
    public ResponseEntity<UserPoints> getPoints(Authentication auth) {
        UUID userId = UUID.fromString(auth.getName());
        return pointsService.getPointsByUser(userId)
                .map(ResponseEntity::ok)
                .orElseGet(() -> {
                    UserPoints empty = new UserPoints();
                    empty.setUserId(userId);
                    empty.setTotalPoints(0);
                    empty.setLevel(1);
                    return ResponseEntity.ok(empty);
                });
    }
}
