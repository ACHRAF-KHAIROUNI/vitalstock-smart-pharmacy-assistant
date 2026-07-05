package com.pharmacy.management.repository;

import com.pharmacy.management.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    // 1. Récupère les produits dont le stock est inférieur ou égal au seuil d'alerte
    @Query("SELECT p FROM Product p WHERE p.stockQuantity <= p.minStockAlert")
    List<Product> findLowStockProducts();

    // 2. Récupère les produits qui périment avant une certaine date (ex: dans les 3 prochains mois)
    List<Product> findByExpiryDateBefore(LocalDate date);
}