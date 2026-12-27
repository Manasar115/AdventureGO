package com.agventurego.backend.repository;

import com.agventurego.backend.Activity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityRepository extends JpaRepository<Activity, String> {
}