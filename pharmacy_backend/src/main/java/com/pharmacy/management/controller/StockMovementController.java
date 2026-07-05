package com.pharmacy.management.controller;

import com.pharmacy.management.model.StockMovement;
import com.pharmacy.management.repository.StockMovementRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/stock-movements")
public class StockMovementController {

    @Autowired
    private StockMovementRepository stockMovementRepository;

    // RÃ©cupÃ©rer l'historique complet des mouvements de stock triÃ©s par date dÃ©croissante
    @GetMapping
    public List<StockMovement> getAllStockMovements() {
        return stockMovementRepository.findAllByOrderByMovementDateDesc();
    }
}
