package com.pharmacy.management.controller;

import com.pharmacy.management.model.Category;
import com.pharmacy.management.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    @Autowired
    private CategoryRepository categoryRepository;

    // Lister toutes les catÃ©gories
    @GetMapping
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    // CrÃ©er une nouvelle catÃ©gorie
    @PostMapping
    public Category createCategory(@RequestBody Category category) {
        return categoryRepository.save(category);
    }

    // Supprimer une catÃ©gorie si elle n'est pas utilisÃ©e
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCategory(@PathVariable Long id) {
        return categoryRepository.findById(id).map(category -> {
            if (category.getProducts() != null && !category.getProducts().isEmpty()) {
                return ResponseEntity.badRequest().body("Cette catÃ©gorie contient des mÃ©dicaments et ne peut pas Ãªtre supprimÃ©e.");
            }
            categoryRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}