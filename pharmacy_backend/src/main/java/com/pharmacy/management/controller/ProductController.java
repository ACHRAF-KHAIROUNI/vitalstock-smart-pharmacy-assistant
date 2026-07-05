package com.pharmacy.management.controller;

import com.pharmacy.management.model.Product;
import com.pharmacy.management.model.StockMovement;
import com.pharmacy.management.repository.ProductRepository;
import com.pharmacy.management.repository.StockMovementRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid; // <-- L'IMPORT MANQUANT POUR @Valid

import com.pharmacy.management.service.FileStorageService;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @Autowired
    private StockMovementRepository stockMovementRepository;

    @GetMapping
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    @PostMapping
    public Product createProduct(@Valid @RequestBody Product product) {
        Product savedProduct = productRepository.save(product);

        // Log de traçabilité d'entrée de stock
        StockMovement movement = new StockMovement();
        movement.setProduct(savedProduct);
        movement.setType("ENTREE");
        movement.setQuantity(savedProduct.getStockQuantity());
        movement.setDescription("Entrée initiale de stock (Création de lot)");
        stockMovementRepository.save(movement);

        return savedProduct;
    }

    @PostMapping("/{id}/image")
    public ResponseEntity<Product> uploadProductImage(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        Product product = productRepository.findById(id).orElse(null);
        if (product == null) {
            return ResponseEntity.notFound().build();
        }
        try {
            // Si le produit avait déjà une image, on l'efface du disque dur pour éviter de polluer le stockage (Update)
            if (product.getImageUrl() != null) {
                fileStorageService.deleteImage(product.getImageUrl());
            }
            
            // On sauvegarde la nouvelle image
            String newImageUrl = fileStorageService.saveImage(file);
            product.setImageUrl(newImageUrl);
            
            return ResponseEntity.ok(productRepository.save(product));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable Long id) {
        return productRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id, @Valid @RequestBody Product productDetails) {
        return productRepository.findById(id).map(product -> {
            int oldQty = product.getStockQuantity();
            int newQty = productDetails.getStockQuantity();

            product.setName(productDetails.getName());
            product.setDescription(productDetails.getDescription());
            product.setBarcode(productDetails.getBarcode());
            product.setPrice(productDetails.getPrice());
            product.setStockQuantity(productDetails.getStockQuantity());
            product.setMinStockAlert(productDetails.getMinStockAlert());
            product.setExpiryDate(productDetails.getExpiryDate());
            product.setCategory(productDetails.getCategory());
            
            Product updatedProduct = productRepository.save(product);

            // Log d'ajustement si la quantité change
            if (oldQty != newQty) {
                StockMovement movement = new StockMovement();
                movement.setProduct(updatedProduct);
                movement.setType("AJUSTEMENT");
                movement.setQuantity(newQty - oldQty);
                movement.setDescription("Ajustement manuel de stock (de " + oldQty + " à " + newQty + ")");
                stockMovementRepository.save(movement);
            }

            return ResponseEntity.ok(updatedProduct);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        return productRepository.findById(id).map(product -> {
            // Nettoyer d'abord l'historique des mouvements de stock pour éviter les violations de clé étrangère
            stockMovementRepository.findAll().forEach(m -> {
                if (m.getProduct().getId().equals(id)) {
                    stockMovementRepository.delete(m);
                }
            });

            // Supprimer le fichier image du serveur physique
            if (product.getImageUrl() != null) {
                fileStorageService.deleteImage(product.getImageUrl());
            }

            productRepository.delete(product);
            return ResponseEntity.noContent().<Void>build();
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/alerts/low-stock")
    public List<Product> getLowStockAlerts() {
        return productRepository.findLowStockProducts();
    }

    @GetMapping("/alerts/expired")
    public List<Product> getExpiredAlerts() {
        return productRepository.findByExpiryDateBefore(java.time.LocalDate.now().plusDays(90));
    }
}