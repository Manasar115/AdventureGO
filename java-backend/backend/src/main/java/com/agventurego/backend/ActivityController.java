
package com.agventurego.backend;

import com.agventurego.backend.repository.ActivityRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/activities")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://localhost:5174"
})
public class ActivityController {

    private final ActivityRepository activityRepository;

    public ActivityController(ActivityRepository activityRepository) {
        this.activityRepository = activityRepository;
    }

    // GET ALL ACTIVITIES
    @GetMapping
    public Map<String, Object> getActivities() {

        Map<String, Object> response = new HashMap<>();

        response.put("activities", activityRepository.findAll());

        return response;
    }

    // GET SINGLE ACTIVITY BY ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getActivityById(
            @PathVariable String id) {

        return activityRepository.findById(id)
                .map(activity -> {

                    Map<String, Object> response = new HashMap<>();

                    response.put("activity", activity);

                    return ResponseEntity.ok(response);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ADD NEW ACTIVITY
    @PostMapping
    public ResponseEntity<?> addActivity(
            @RequestBody Activity activity) {

        if (activity.getName() == null ||
                activity.getName().trim().isEmpty()) {

            return ResponseEntity.badRequest()
                    .body("Activity name is required");
        }

        Activity savedActivity =
                activityRepository.save(activity);

        Map<String, Object> response = new HashMap<>();

        response.put("activity", savedActivity);

        return ResponseEntity.ok(response);
    }

    // UPDATE EXISTING ACTIVITY
    @PutMapping("/{id}")
    public ResponseEntity<?> updateActivity(
            @PathVariable String id,
            @RequestBody Activity updatedActivity) {

        return activityRepository.findById(id)
                .map(activity -> {

                    activity.setName(updatedActivity.getName());
                    activity.setLocation(updatedActivity.getLocation());
                    activity.setDescription(updatedActivity.getDescription());
                    activity.setPrice(updatedActivity.getPrice());
                    activity.setDuration(updatedActivity.getDuration());
                    activity.setDifficulty(updatedActivity.getDifficulty());
                    activity.setAgeLimit(updatedActivity.getAgeLimit());
                    activity.setAvailableSlots(updatedActivity.getAvailableSlots());
                    activity.setRating(updatedActivity.getRating());
                    activity.setImageUrl(updatedActivity.getImageUrl());
                    activity.setCategoryId(updatedActivity.getCategoryId());

                    Activity savedActivity =
                            activityRepository.save(activity);

                    Map<String, Object> response = new HashMap<>();

                    response.put("activity", savedActivity);

                    return ResponseEntity.ok(response);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // DELETE ACTIVITY
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteActivity(
            @PathVariable String id) {

        if (!activityRepository.existsById(id)) {

            return ResponseEntity.notFound().build();
        }

        activityRepository.deleteById(id);

        return ResponseEntity.ok(
                "Activity deleted successfully"
        );
    }
}
