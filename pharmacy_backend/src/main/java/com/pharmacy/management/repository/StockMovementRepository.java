package com.pharmacy.management.repository;

import com.pharmacy.management.model.StockMovement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface StockMovementRepository extends JpaRepository<StockMovement, Long> {
    
    // Récupérer tous les mouvements de stock triés du plus récent au plus ancien
    List<StockMovement> findAllByOrderByMovementDateDesc();
}
