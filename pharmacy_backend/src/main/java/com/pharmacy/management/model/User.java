package com.pharmacy.management.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "users")
@Getter
@Setter
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Le nom d'utilisateur est obligatoire")
    @Column(unique = true, nullable = false)
    private String username;

    @NotBlank(message = "Le mot de passe est obligatoire")
    @Column(nullable = false)
    private String password;

    @NotBlank(message = "Le nom complet est obligatoire")
    @Column(nullable = false)
    private String fullName;

    @NotBlank(message = "Le rôle est obligatoire")
    @Column(nullable = false)
    private String role; // "ADMIN", "MANAGER", "SELLER"
}
