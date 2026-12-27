package com.agventurego.backend.repository;

import com.agventurego.backend.Category;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<Category, String> {

}
