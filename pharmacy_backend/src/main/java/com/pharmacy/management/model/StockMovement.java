package com.pharmacy.management.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "stock_movements")
public class StockMovement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(nullable = false)
    private String type; // ENTREE, SORTIE, AJUSTEMENT

    @Column(nullable = false)
    private Integer quantity;

    private String description;

    @Column(nullable = false)
    private LocalDateTime movementDate;

    public StockMovement() {
        this.movementDate = LocalDateTime.now();
    }

    public StockMovement(Long id, Product product, String type, Integer quantity, String description, LocalDateTime movementDate) {
        this.id = id;
        this.product = product;
        this.type = type;
        this.quantity = quantity;
        this.description = description;
        this.movementDate = movementDate;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Product getProduct() {
        return product;
    }

    public void setProduct(Product product) {
        this.product = product;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDateTime getMovementDate() {
        return movementDate;
    }

    public void setMovementDate(LocalDateTime movementDate) {
        this.movementDate = movementDate;
    }
}
