package com.pharmacy.management.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;

@Service
public class FileStorageService {
    
    // Le dossier où seront stockées les images à l'intérieur du conteneur Docker
    private final String UPLOAD_DIR = "uploads/images/";

    public String saveImage(MultipartFile file) throws IOException {
        Path uploadPath = Paths.get(UPLOAD_DIR);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath); // Crée le dossier s'il n'existe pas
        }

        // Génère un nom unique pour éviter d'écraser des images ayant le même nom
        String fileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
        Path filePath = uploadPath.resolve(fileName);
        
        // Copie le fichier sur le disque
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
        
        // Retourne le chemin qui sera sauvegardé dans MySQL
        return "/images/" + fileName; 
    }

    public void deleteImage(String imageUrl) {
        if (imageUrl != null && imageUrl.startsWith("/images/")) {
            String fileName = imageUrl.substring(8); // Récupère juste le nom du fichier
            Path filePath = Paths.get(UPLOAD_DIR).resolve(fileName);
            try {
                Files.deleteIfExists(filePath); // Supprime le fichier physique
            } catch (IOException e) {
                System.out.println("Erreur lors de la suppression de l'image : " + e.getMessage());
            }
        }
    }
}