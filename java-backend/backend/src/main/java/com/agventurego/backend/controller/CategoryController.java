package com.agventurego.backend.controller;

import com.agventurego.backend.Category;
import com.agventurego.backend.repository.CategoryRepository;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class CategoryController {

    private final CategoryRepository categoryRepository;

    public CategoryController(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    // Get all categories
    @GetMapping
    public Map<String, Object> getAllCategories() {
        List<Category> categories = categoryRepository.findAll();
        return Map.of("categories", categories);
    }

    // Add a new category
    @PostMapping
    public ResponseEntity<?> addCategory(@RequestBody Category category) {

        if (category.getName() == null || category.getName().trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Category name is required"));
        }

        Category savedCategory = categoryRepository.save(category);

        return ResponseEntity.ok(
                Map.of("category", savedCategory)
        );
    }

    // Update category
    @PutMapping("/{id}")
    public ResponseEntity<?> updateCategory(
            @PathVariable String id,
            @RequestBody Category updatedCategory) {

        return categoryRepository.findById(id)
                .map(category -> {
                    category.setName(updatedCategory.getName());
                    category.setDescription(updatedCategory.getDescription());

                    Category savedCategory = categoryRepository.save(category);

                    return ResponseEntity.ok(
                            Map.of("category", savedCategory)
                    );
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Delete category
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCategory(@PathVariable String id) {

        if (!categoryRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        categoryRepository.deleteById(id);

        return ResponseEntity.ok(
                Map.of("message", "Category deleted successfully")
        );
    }
}