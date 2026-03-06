package com.habittracker.repository;

import com.habittracker.model.UserPoints;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface UserPointsRepository extends JpaRepository<UserPoints, UUID> {
}
