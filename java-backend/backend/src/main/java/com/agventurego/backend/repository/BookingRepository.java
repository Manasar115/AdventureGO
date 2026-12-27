package com.agventurego.backend.repository;

import com.agventurego.backend.Booking;
import com.agventurego.backend.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUser(User user);
}