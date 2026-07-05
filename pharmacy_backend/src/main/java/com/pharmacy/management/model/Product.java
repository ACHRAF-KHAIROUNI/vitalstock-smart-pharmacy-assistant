package com.pharmacy.management.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "products", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"barcode", "expiry_date"})
})
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Le nom du médicament est obligatoire")
    @Column(nullable = false)
    private String name;

    private String description;

    @NotBlank(message = "Le code-barres est obligatoire")
    @Column(nullable = false)
    private String barcode;

    @NotNull(message = "Le prix est obligatoire")
    @Positive(message = "Le prix doit être strictement supérieur à 0")
    @Column(nullable = false)
    private BigDecimal price;

    @NotNull(message = "La quantité en stock est obligatoire")
    @Min(value = 0, message = "La quantité en stock ne peut pas être négative")
    @Column(nullable = false)
    private Integer stockQuantity;

    @NotNull(message = "Le seuil d'alerte est obligatoire")
    @Min(value = 0, message = "Le seuil d'alerte ne peut pas être négatif")
    @Column(nullable = false)
    private Integer minStockAlert;

    @NotNull(message = "La date de péremption est obligatoire")
    @Column(nullable = false)
    private LocalDate expiryDate;

    @ManyToOne
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    // Constructeurs
    public Product() {}

    public Product(Long id, String name, String description, String barcode, BigDecimal price, Integer stockQuantity, Integer minStockAlert, LocalDate expiryDate, Category category) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.barcode = barcode;
        this.price = price;
        this.stockQuantity = stockQuantity;
        this.minStockAlert = minStockAlert;
        this.expiryDate = expiryDate;
        this.category = category;
    }

    // Getters et Setters manuels (Ultra-fiables pour le compilateur)
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getBarcode() { return barcode; }
    public void setBarcode(String barcode) { this.barcode = barcode; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public Integer getStockQuantity() { return stockQuantity; }
    public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }

    public Integer getMinStockAlert() { return minStockAlert; }
    public void setMinStockAlert(Integer minStockAlert) { this.minStockAlert = minStockAlert; }

    public LocalDate getExpiryDate() { return expiryDate; }
    public void setExpiryDate(LocalDate expiryDate) { this.expiryDate = expiryDate; }

    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }

    
    @Column(name = "image_url")
    private String imageUrl;
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
}