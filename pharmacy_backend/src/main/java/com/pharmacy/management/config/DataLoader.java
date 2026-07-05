package com.pharmacy.management.config;

import com.pharmacy.management.model.User;
import com.pharmacy.management.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {

    private final UserRepository userRepository;

    public DataLoader(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        // Insère des utilisateurs par défaut si la table est vide
        if (userRepository.count() == 0) {
            
            // 1. Administrateur
            User admin = new User();
            admin.setUsername("admin");
            admin.setPassword("admin");
            admin.setFullName("Administrateur VitalStock");
            admin.setRole("ADMIN");
            userRepository.save(admin);

            // 2. Manager
            User manager = new User();
            manager.setUsername("manager");
            manager.setPassword("manager");
            manager.setFullName("Manager VitalStock");
            manager.setRole("MANAGER");
            userRepository.save(manager);

            // 3. Vendeur
            User seller = new User();
            seller.setUsername("vendeur");
            seller.setPassword("vendeur");
            seller.setFullName("Vendeur VitalStock");
            seller.setRole("SELLER");
            userRepository.save(seller);

            System.out.println(">>> Données de test (utilisateurs) initialisées avec succès !");
        }
    }
}
