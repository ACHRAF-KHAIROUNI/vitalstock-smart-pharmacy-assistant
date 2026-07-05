package com.pharmacy.management.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

@Component
public class ImageSeedInitializer implements CommandLineRunner {

    @Override
    public void run(String... args) throws Exception {
        Path initPath = Paths.get("init_uploads", "images");
        Path destPath = Paths.get("uploads", "images");

        File initDir = initPath.toFile();
        File destDir = destPath.toFile();

        if (initDir.exists() && initDir.isDirectory()) {
            if (!destDir.exists()) {
                destDir.mkdirs();
                System.out.println("ImageSeedInitializer: Création du dossier cible des images: " + destDir.getAbsolutePath());
            }

            File[] destFiles = destDir.listFiles();
            if (destFiles == null || destFiles.length == 0) {
                System.out.println("ImageSeedInitializer: Le dossier des images est vide. Amorçage des images par défaut...");
                File[] initFiles = initDir.listFiles();
                if (initFiles != null) {
                    for (File file : initFiles) {
                        if (file.isFile()) {
                            Path srcFile = file.toPath();
                            Path targetFile = destPath.resolve(file.getName());
                            try {
                                Files.copy(srcFile, targetFile, StandardCopyOption.REPLACE_EXISTING);
                                System.out.println("ImageSeedInitializer: Image copiée avec succès: " + file.getName());
                            } catch (IOException e) {
                                System.err.println("ImageSeedInitializer: Erreur lors de la copie de " + file.getName() + ": " + e.getMessage());
                            }
                        }
                    }
                    System.out.println("ImageSeedInitializer: Amorçage des images terminé !");
                }
            } else {
                System.out.println("ImageSeedInitializer: Le dossier des images contient déjà des fichiers. Amorçage ignoré.");
            }
        } else {
            System.out.println("ImageSeedInitializer: Dossier d'initialisation des images manquant: " + initDir.getAbsolutePath());
        }
    }
}
