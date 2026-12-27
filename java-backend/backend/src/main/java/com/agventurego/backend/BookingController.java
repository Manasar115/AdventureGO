package com.agventurego.backend;

import com.agventurego.backend.repository.BookingRepository;
import com.agventurego.backend.repository.UserRepository;
import com.agventurego.backend.repository.ActivityRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class BookingController {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final ActivityRepository activityRepository;
    private final JwtService jwtService;

    public BookingController(
            BookingRepository bookingRepository,
            UserRepository userRepository,
            ActivityRepository activityRepository,
            JwtService jwtService) {

        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.activityRepository = activityRepository;
        this.jwtService = jwtService;
    }

    private String getEmail(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            throw new RuntimeException("Please login first.");
        }

        return jwtService.extractEmail(authorization.substring(7));
    }

    // CREATE BOOKING
    @PostMapping
    public ResponseEntity<?> createBooking(
            @RequestHeader("Authorization") String authorization,
            @RequestBody Map<String, Object> request) {

        try {
            String email = getEmail(authorization);

            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            String activityId = request.get("activityId").toString();

            Activity activity = activityRepository.findById(activityId)
                    .orElseThrow(() -> new RuntimeException("Activity not found"));

            LocalDate travelDate =
                    LocalDate.parse(request.get("travelDate").toString());

            int numberOfPeople =
                    Integer.parseInt(request.get("numberOfPeople").toString());

            if (numberOfPeople <= 0 || !travelDate.isAfter(LocalDate.now())) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Invalid date or number of people."));
            }

            Booking booking = new Booking();
            booking.setUser(user);
            booking.setActivity(activity);
            booking.setTravelDate(travelDate);
            booking.setNumberOfPeople(numberOfPeople);

            Booking saved = bookingRepository.save(booking);

            return ResponseEntity.ok(Map.of(
                    "message", "Booking created successfully!",
                    "bookingId", saved.getId(),
                    "status", saved.getStatus()
            ));

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // GET MY BOOKINGS
    @GetMapping
    public ResponseEntity<?> getMyBookings(
            @RequestHeader("Authorization") String authorization) {

        try {
            String email = getEmail(authorization);

            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            return ResponseEntity.ok(
                    bookingRepository.findByUser(user)
            );

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // CANCEL BOOKING
    @DeleteMapping("/{id}")
    public ResponseEntity<?> cancelBooking(
            @RequestHeader("Authorization") String authorization,
            @PathVariable Long id) {

        try {
            String email = getEmail(authorization);

            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            Booking booking = bookingRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Booking not found"));

            if (!booking.getUser().getId().equals(user.getId())) {
                return ResponseEntity.status(403)
                        .body(Map.of("message", "You cannot cancel this booking."));
            }

            booking.setStatus("CANCELLED");
            bookingRepository.save(booking);

            return ResponseEntity.ok(
                    Map.of("message", "Booking cancelled successfully!")
            );

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }
}