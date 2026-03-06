package com.habittracker.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "user_achievements")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserAchievement {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", columnDefinition = "uuid")
    private UUID id;

    @Column(name = "user_id", nullable = false, columnDefinition = "uuid")
    private UUID userId;

    @Column(name = "achievement_id", nullable = false, columnDefinition = "uuid")
    private UUID achievementId;

    @Column(name = "unlocked_at")
    private OffsetDateTime unlockedAt;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "achievement_id", insertable = false, updatable = false)
    private Achievement achievement;

    @PrePersist
    protected void onCreate() {
        unlockedAt = OffsetDateTime.now();
    }
}
