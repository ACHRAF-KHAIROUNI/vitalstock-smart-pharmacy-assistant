package com.pharmacy.management.controller;

import com.pharmacy.management.model.Product;
import com.pharmacy.management.model.Sale;
import com.pharmacy.management.model.SaleItem;
import com.pharmacy.management.model.StockMovement;
import com.pharmacy.management.repository.ProductRepository;
import com.pharmacy.management.repository.SaleRepository;
import com.pharmacy.management.repository.StockMovementRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/sales")
public class SaleController {

    @Autowired
    private SaleRepository saleRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private StockMovementRepository stockMovementRepository;

    // Lister toutes les ventes
    @GetMapping
    public List<Sale> getAllSales() {
        return saleRepository.findAll();
    }

    // Effectuer une nouvelle vente
    @PostMapping
    public ResponseEntity<?> createSale(@RequestBody Sale sale) {
        if (sale.getItems() == null || sale.getItems().isEmpty()) {
            return ResponseEntity.badRequest().body("La vente doit contenir au moins un article.");
        }

        BigDecimal calculatedTotal = BigDecimal.ZERO;
        List<Product> productsToSave = new ArrayList<>();
        List<SaleItem> validatedItems = new ArrayList<>();

        // 1. Validation de tous les articles et du stock
        for (SaleItem item : sale.getItems()) {
            if (item.getProduct() == null || item.getProduct().getId() == null) {
                return ResponseEntity.badRequest().body("Chaque article de vente doit rÃ©fÃ©rencer un produit valide.");
            }
            if (item.getQuantity() == null || item.getQuantity() <= 0) {
                return ResponseEntity.badRequest().body("La quantitÃ© vendue doit Ãªtre supÃ©rieure Ã  0.");
            }

            Product product = productRepository.findById(item.getProduct().getId()).orElse(null);
            if (product == null) {
                return ResponseEntity.badRequest().body("Le produit avec l'ID " + item.getProduct().getId() + " n'existe pas.");
            }

            // VÃ©rification du stock
            if (product.getStockQuantity() < item.getQuantity()) {
                return ResponseEntity.badRequest().body("Stock insuffisant pour le produit : " + product.getName() 
                    + ". Stock disponible : " + product.getStockQuantity() 
                    + " (DemandÃ© : " + item.getQuantity() + ")");
            }

            // DÃ©duction du stock
            product.setStockQuantity(product.getStockQuantity() - item.getQuantity());
            productsToSave.add(product);

            // Calcul du sous-total
            BigDecimal itemTotal = product.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            calculatedTotal = calculatedTotal.add(itemTotal);

            // PrÃ©paration de la ligne de vente finale
            SaleItem validatedItem = new SaleItem();
            validatedItem.setSale(sale);
            validatedItem.setProduct(product);
            validatedItem.setQuantity(item.getQuantity());
            validatedItem.setUnitPrice(product.getPrice()); // prix avec TVA inclu
            validatedItems.add(validatedItem);
        }

        // 2. Si la validation est passÃ©e, on met Ã  jour les stocks en base
        productRepository.saveAll(productsToSave);

        // 3. Configuration de la vente
        sale.setItems(validatedItems);
        sale.setTotalAmount(calculatedTotal);
        sale.setSaleDate(LocalDateTime.now());
        if (sale.getClientName() == null || sale.getClientName().trim().isEmpty()) {
            sale.setClientName("Anonyme");
        }

        // Sauvegarde de la transaction
        Sale savedSale = saleRepository.save(sale);

        // 4. Enregistrement des mouvements de stock (Sortie)
        for (SaleItem item : savedSale.getItems()) {
            StockMovement movement = new StockMovement();
            movement.setProduct(item.getProduct());
            movement.setType("SORTIE");
            movement.setQuantity(-item.getQuantity()); // QuantitÃ© nÃ©gative pour la sortie
            movement.setDescription("Sortie de stock (Vente Facture #FAC-" + savedSale.getId() + ")");
            stockMovementRepository.save(movement);
        }

        return ResponseEntity.ok(savedSale);
    }
}
