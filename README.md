# VitalStock — Système de Gestion de Pharmacie

> **Projet Académique** — Application web complète de gestion d'une officine pharmaceutique développée dans le cadre d'un projet universitaire.

---

## Table des Matières

- [Présentation](#présentation)
- [Architecture du Projet](#architecture-du-projet)
- [Technologies Utilisées](#technologies-utilisées)
- [Schéma de la Base de Données](#schéma-de-la-base-de-données)
- [Diagramme de Classes](#diagramme-de-classes)
- [Diagramme d'Architecture](#diagramme-darchitecture)
- [Fonctionnalités](#fonctionnalités)
- [Prérequis](#prérequis)
- [Installation et Démarrage](#installation-et-démarrage)
- [Variables d'Environnement](#variables-denvironnement)
- [Structure des Fichiers](#structure-des-fichiers)
- [API REST Endpoints](#api-rest-endpoints)
- [Sécurité et Contrôle d'Accès](#sécurité-et-contrôle-daccès)

---

## Présentation

**VitalStock** est une application full-stack de gestion pharmaceutique permettant :

- La gestion complète du catalogue de médicaments (CRUD avec images)
- Le suivi du stock en temps réel avec alertes de seuil critique
- L'enregistrement et l'historique des ventes (caisse)
- Un tableau de bord analytique avec graphiques de performance
- Un catalogue public client avec assistant IA médical intégré (Google Gemini)
- Un système d'authentification basé sur les rôles (RBAC)

---

## Architecture du Projet

Le projet suit une architecture **3-tiers** classique :

```
┌─────────────────────────────────────────────────────┐
│                    CLIENT (Navigateur)               │
│         React 19 + TypeScript + Tailwind CSS         │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP / REST API (JSON)
┌──────────────────────▼──────────────────────────────┐
│               BACKEND (Serveur d'Application)        │
│          Spring Boot 3.x + Java 21 + JPA/Hibernate   │
│         Authentification par Token UUID (Session)     │
└──────────────────────┬──────────────────────────────┘
                       │ JDBC / MySQL Connector
┌──────────────────────▼──────────────────────────────┐
│             BASE DE DONNÉES (Persistance)            │
│                    MySQL 8.0                         │
│              Docker Volume Persistant                │
└─────────────────────────────────────────────────────┘
```

---

## Technologies Utilisées

| Couche        | Technologie                         | Version   |
|---------------|-------------------------------------|-----------|
| **Frontend**  | React                               | 19.x      |
| **Frontend**  | TypeScript                          | 5.x       |
| **Frontend**  | Vite (Build Tool)                   | 8.x       |
| **Frontend**  | Tailwind CSS                        | 4.x       |
| **Frontend**  | Recharts (Graphiques)               | 2.x       |
| **Frontend**  | Lucide React (Icônes)               | latest    |
| **Frontend**  | Axios (HTTP Client)                 | latest    |
| **Backend**   | Java                                | 21 (LTS)  |
| **Backend**   | Spring Boot                         | 3.x       |
| **Backend**   | Spring Data JPA / Hibernate         | 6.x       |
| **Backend**   | Lombok                              | latest    |
| **Backend**   | Maven                               | 3.9.x     |
| **BDD**       | MySQL                               | 8.0       |
| **Infra**     | Docker & Docker Compose             | latest    |
| **IA**        | Google Gemini API                   | v1beta    |

---

## Schéma de la Base de Données

### Tables

#### `categories`
| Colonne       | Type         | Contraintes                |
|---------------|--------------|----------------------------|
| `id`          | BIGINT (PK)  | AUTO_INCREMENT             |
| `name`        | VARCHAR(255) | NOT NULL, UNIQUE           |
| `description` | VARCHAR(255) | NULLABLE                   |

#### `products`
| Colonne          | Type         | Contraintes                          |
|------------------|--------------|--------------------------------------|
| `id`             | BIGINT (PK)  | AUTO_INCREMENT                       |
| `name`           | VARCHAR(255) | NOT NULL                             |
| `description`    | TEXT         | NULLABLE                             |
| `barcode`        | VARCHAR(255) | NOT NULL                             |
| `price`          | DECIMAL      | NOT NULL, > 0                        |
| `stock_quantity` | INT          | NOT NULL, >= 0                       |
| `min_stock_alert`| INT          | NOT NULL, >= 0                       |
| `expiry_date`    | DATE         | NOT NULL                             |
| `image_url`      | VARCHAR(255) | NULLABLE                             |
| `category_id`    | BIGINT (FK)  | NOT NULL → `categories.id`           |

> **Contrainte unique** : (`barcode`, `expiry_date`) — un même code-barres peut exister avec des dates de péremption différentes (lots distincts).

#### `sales`
| Colonne               | Type         | Contraintes        |
|------------------------|--------------|--------------------|
| `id`                   | BIGINT (PK)  | AUTO_INCREMENT     |
| `sale_date`            | DATETIME     | NOT NULL           |
| `client_name`          | VARCHAR(255) | NULLABLE           |
| `prescription_details` | TEXT         | NULLABLE           |
| `total_amount`         | DECIMAL      | NOT NULL           |

#### `sale_items`
| Colonne      | Type         | Contraintes                |
|--------------|--------------|----------------------------|
| `id`         | BIGINT (PK)  | AUTO_INCREMENT             |
| `sale_id`    | BIGINT (FK)  | NOT NULL → `sales.id`      |
| `product_id` | BIGINT (FK)  | NOT NULL → `products.id`   |
| `quantity`   | INT          | NOT NULL                   |
| `unit_price` | DECIMAL      | NOT NULL                   |

#### `stock_movements`
| Colonne         | Type         | Contraintes                |
|-----------------|--------------|----------------------------|
| `id`            | BIGINT (PK)  | AUTO_INCREMENT             |
| `product_id`    | BIGINT (FK)  | NOT NULL → `products.id`   |
| `type`          | VARCHAR(255) | NOT NULL (ENTREE/SORTIE/AJUSTEMENT) |
| `quantity`      | INT          | NOT NULL                   |
| `description`   | VARCHAR(255) | NULLABLE                   |
| `movement_date` | DATETIME     | NOT NULL                   |

#### `users`
| Colonne     | Type         | Contraintes                          |
|-------------|--------------|--------------------------------------|
| `id`        | BIGINT (PK)  | AUTO_INCREMENT                       |
| `username`  | VARCHAR(255) | NOT NULL, UNIQUE                     |
| `password`  | VARCHAR(255) | NOT NULL                             |
| `full_name` | VARCHAR(255) | NOT NULL                             |
| `role`      | VARCHAR(255) | NOT NULL (ADMIN / MANAGER / SELLER)  |

---

## Diagramme de Classes

```mermaid
classDiagram
    class Category {
        -Long id
        -String name
        -String description
        +List~Product~ products
    }
    
    class Product {
        -Long id
        -String name
        -String description
        -String barcode
        -BigDecimal price
        -Integer stockQuantity
        -Integer minStockAlert
        -LocalDate expiryDate
        -String imageUrl
        +Category category
    }
    
    class Sale {
        -Long id
        -LocalDateTime saleDate
        -String clientName
        -String prescriptionDetails
        -BigDecimal totalAmount
        +List~SaleItem~ items
    }
    
    class SaleItem {
        -Long id
        -Integer quantity
        -BigDecimal unitPrice
        +Sale sale
        +Product product
    }
    
    class StockMovement {
        -Long id
        -String type
        -Integer quantity
        -String description
        -LocalDateTime movementDate
        +Product product
    }
    
    class User {
        -Long id
        -String username
        -String password
        -String fullName
        -String role
    }

    Category "1" --> "*" Product : contient
    Product "1" --> "*" SaleItem : vendu dans
    Product "1" --> "*" StockMovement : suivi par
    Sale "1" --> "*" SaleItem : composée de
```

---

## Diagramme d'Architecture

```mermaid
graph TB
    subgraph Client["🖥️ Navigateur Web"]
        A[React SPA<br/>TypeScript + Tailwind]
        B[Assistant IA<br/>Google Gemini API]
    end

    subgraph Docker["🐳 Docker Compose"]
        subgraph Backend["Spring Boot Container"]
            C[REST Controllers]
            D[JPA Repositories]
            E[Security Interceptor]
            F[Session Manager]
            G[File Storage Service]
        end
        subgraph DB["MySQL Container"]
            H[(pharmacy_db)]
        end
    end

    A -->|HTTP REST| C
    B -->|HTTPS| I[Google Gemini API]
    C --> E
    E --> F
    C --> D
    D -->|JDBC| H
    C --> G
    G -->|Filesystem| J[uploads/images/]
```

---

## Fonctionnalités

### Page Publique (Clients)
- Vitrine de la pharmacie avec informations de contact
- Catalogue de médicaments consultable (recherche, filtres par catégorie)
- Affichage simplifié (disponibilité En Stock / Rupture, prix public TTC)
- **Assistant Médical IA** (Google Gemini) pour questions de santé et recherche de produits

### Espace Authentifié (Personnel)

| Fonctionnalité                | SELLER | MANAGER | ADMIN |
|-------------------------------|:------:|:-------:|:-----:|
| Tableau de bord analytique    |   ✗    |    ✓    |   ✓   |
| Catalogue produits (lecture)  |   ✓    |    ✓    |   ✓   |
| Catalogue produits (CRUD)     |   ✗    |    ✓    |   ✓   |
| Gestion de stock              |   ✗    |    ✓    |   ✓   |
| Caisse / Ventes               |   ✓    |    ✓    |   ✓   |
| Historique des ventes         |   ✓    |    ✓    |   ✓   |
| Gestion des utilisateurs      |   ✗    |    ✗    |   ✓   |

---

## Prérequis

- **Docker Desktop** (inclut Docker Compose)
- **Node.js** 18+ et **npm** (pour le développement frontend)
- **Java 21** (pour le développement backend sans Docker)
- **Clé API Google Gemini** (pour l'assistant IA médical)

---

## Installation et Démarrage

### 1. Cloner le dépôt

```bash
git clone https://github.com/ACHRAF-KHAIROUNI/vitalstock-smart-pharmacy-assistant.git
cd vitalstock-smart-pharmacy-assistant
```

### 2. Configurer les variables d'environnement

```bash
# Copier le fichier d'exemple à la racine
cp .env.example .env
```

Éditer le fichier `.env` à la racine de votre projet et renseigner votre clé API Gemini :
```env
GEMINI_API_KEY=VOTRE_CLE_API_GEMINI
```

### 3. Démarrage avec Docker Compose (Recommandé)

```bash
# Construire et démarrer tous les services
docker-compose up --build -d

# Vérifier que les conteneurs tournent
docker-compose ps
```

L'application sera accessible sur : **http://localhost:8080**

### 4. Développement Frontend (mode séparé)

```bash
cd pharmacy_frontend
npm install
npm run dev
```

Le serveur de développement Vite démarre sur **http://localhost:5173**

### 5. Build Frontend pour Production

```bash
cd pharmacy_frontend
npm run build
```

Le build génère les fichiers dans `pharmacy_frontend/dist/`. Pour servir le frontend depuis Spring Boot, copier le contenu de `dist/` dans `pharmacy_backend/src/main/resources/static/`.

### 6. Comptes de test par défaut

| Rôle    | Identifiant | Mot de passe |
|---------|-------------|--------------|
| Admin   | `admin`     | `admin`      |
| Manager | `manager`   | `manager`    |
| Vendeur | `vendeur`   | `vendeur`    |

---

## Variables d'Environnement

### Variables du fichier `.env` racine (Docker / Backend)

Toutes les configurations sont centralisées dans le fichier `.env` situé à la racine du projet :

| Variable                       | Description                                | Défaut                          |
|--------------------------------|--------------------------------------------|---------------------------------|
| `MYSQL_ROOT_PASSWORD`          | Mot de passe root MySQL                    | `rootpassword`                  |
| `MYSQL_DATABASE`               | Nom de la base de données                  | `pharmacy_db`                   |
| `MYSQL_USER`                   | Utilisateur MySQL                          | `pharmacy_user`                 |
| `MYSQL_PASSWORD`               | Mot de passe utilisateur MySQL             | `pharmacy_password`             |
| `SPRING_DATASOURCE_URL`       | URL JDBC de connexion                      | `jdbc:mysql://pharmacy-db:3306/pharmacy_db` |
| `SPRING_DATASOURCE_USERNAME`  | Utilisateur de connexion BDD               | `pharmacy_user`                 |
| `SPRING_DATASOURCE_PASSWORD`  | Mot de passe connexion BDD                 | `pharmacy_password`             |
| `SPRING_JPA_HIBERNATE_DDL_AUTO`| Stratégie de génération DDL               | `update`                        |
| `CORS_ALLOWED_ORIGINS`        | Origines CORS autorisées (virgule)         | `*`                             |
| `GEMINI_API_KEY`              | **Clé API Google Gemini (secrète)**        | *(obligatoire)*                 |
| `GEMINI_MODEL`                | Modèle d'intelligence artificielle utilisé  | `gemini-3.1-flash-lite`         |

> ⚠️ **Sécurité** : Les clés API et les identifiants de base de données ne doivent **jamais** être commités dans le dépôt Git. Le fichier `.env` racine est protégé et exclu via le fichier `.gitignore`.

---

## Structure des Fichiers

```
vitalstock/
├── docker-compose.yml              # Orchestration des conteneurs
├── .env.example                    # Template variables d'env (backend/docker)
├── .gitignore                      # Fichiers exclus de Git
├── README.md                       # Documentation du projet
│
├── pharmacy_backend/               # API REST Spring Boot
│   ├── Dockerfile                  # Build multi-stage Maven + JRE
│   ├── pom.xml                     # Dépendances Maven
│   └── src/main/
│       ├── java/com/pharmacy/management/
│       │   ├── ManagementApplication.java    # Point d'entrée Spring Boot
│       │   ├── config/
│       │   │   ├── CorsConfig.java           # Configuration CORS centralisée
│       │   │   ├── DataLoader.java           # Données initiales (comptes de test)
│       │   │   ├── SecurityInterceptor.java  # Intercepteur d'authentification RBAC
│       │   │   ├── SessionManager.java       # Gestionnaire de sessions en mémoire
│       │   │   └── WebConfig.java            # Configuration MVC (ressources statiques)
│       │   ├── controller/
│       │   │   ├── AuthController.java       # Login / Logout
│       │   │   ├── CategoryController.java   # CRUD Catégories
│       │   │   ├── ProductController.java    # CRUD Produits + upload images
│       │   │   ├── SaleController.java       # Enregistrement des ventes
│       │   │   ├── StockMovementController.java  # Historique des mouvements
│       │   │   ├── UserController.java       # Gestion des utilisateurs
│       │   │   └── HealthCheckController.java    # Vérification de santé API
│       │   ├── model/                # Entités JPA
│       │   ├── repository/           # Interfaces Spring Data JPA
│       │   ├── service/              # Logique métier
│       │   └── exception/            # Gestion des erreurs
│       └── resources/
│           └── application.properties  # Configuration Spring Boot
│
├── pharmacy_frontend/              # Interface utilisateur React
│   ├── .env.example                # Template variables d'env (frontend)
│   ├── package.json                # Dépendances Node.js
│   ├── vite.config.ts              # Configuration Vite
│   ├── tailwind.config.ts          # Configuration Tailwind CSS
│   └── src/
│       ├── App.tsx                 # Composant racine et routage
│       ├── components/
│       │   ├── LandingPage.tsx     # Page d'accueil publique
│       │   ├── MedicalAI.tsx       # Assistant IA médical (Gemini)
│       │   ├── BrowseProducts.tsx  # Catalogue produits (public/interne)
│       │   ├── Dashboard.tsx       # Tableau de bord analytique
│       │   ├── CatalogView.tsx     # Gestion du catalogue (CRUD)
│       │   ├── InventoryTable.tsx  # Gestion des stocks
│       │   ├── SalesPage.tsx       # Caisse et point de vente
│       │   ├── SalesHistory.tsx    # Historique des ventes
│       │   └── ...                 # Autres composants
│       └── services/
│           └── api.ts              # Client API Axios centralisé
```

---

## API REST Endpoints

### Authentification
| Méthode | Endpoint           | Description                | Accès   |
|---------|--------------------|----------------------------|---------|
| POST    | `/api/auth/login`  | Connexion (retourne token) | Public  |
| POST    | `/api/auth/logout` | Déconnexion                | Authentifié |

### Produits
| Méthode | Endpoint              | Description                    | Accès         |
|---------|-----------------------|--------------------------------|---------------|
| GET     | `/api/products`       | Lister tous les produits       | Public        |
| GET     | `/api/products/{id}`  | Détail d'un produit            | Public        |
| POST    | `/api/products`       | Créer un produit               | MANAGER/ADMIN |
| PUT     | `/api/products/{id}`  | Modifier un produit            | MANAGER/ADMIN |
| DELETE  | `/api/products/{id}`  | Supprimer un produit           | MANAGER/ADMIN |

### Catégories
| Méthode | Endpoint                | Description                  | Accès         |
|---------|-------------------------|------------------------------|---------------|
| GET     | `/api/categories`       | Lister les catégories        | Public        |
| POST    | `/api/categories`       | Créer une catégorie          | MANAGER/ADMIN |
| DELETE  | `/api/categories/{id}`  | Supprimer une catégorie      | MANAGER/ADMIN |

### Ventes
| Méthode | Endpoint        | Description                | Accès           |
|---------|-----------------|----------------------------|-----------------|
| GET     | `/api/sales`    | Historique des ventes      | Authentifié     |
| POST    | `/api/sales`    | Enregistrer une vente      | Authentifié     |

### Stock
| Méthode | Endpoint              | Description                    | Accès         |
|---------|-----------------------|--------------------------------|---------------|
| GET     | `/api/stock-movements`| Historique des mouvements      | Authentifié   |

### Utilisateurs
| Méthode | Endpoint            | Description                  | Accès     |
|---------|---------------------|------------------------------|-----------|
| GET     | `/api/users`        | Lister les utilisateurs      | ADMIN     |
| POST    | `/api/users`        | Créer un utilisateur         | ADMIN     |
| PUT     | `/api/users/{id}`   | Modifier un utilisateur      | ADMIN     |
| DELETE  | `/api/users/{id}`   | Supprimer un utilisateur     | ADMIN     |

---

## Sécurité et Contrôle d'Accès

### Mécanisme d'authentification

1. L'utilisateur se connecte via `POST /api/auth/login` avec ses identifiants.
2. Le serveur génère un **token UUID** unique et le stocke en mémoire (session côté serveur).
3. Le frontend stocke ce token dans `localStorage` et l'envoie automatiquement dans le header `Authorization: Bearer <token>` à chaque requête.
4. Le `SecurityInterceptor` vérifie la validité du token et le rôle de l'utilisateur pour chaque endpoint protégé.

### Routes publiques (sans authentification)
- `POST /api/auth/login`
- `GET /api/products` et `GET /api/categories` (catalogue client)

### Matrice de contrôle d'accès (RBAC)

| Ressource                | SELLER | MANAGER | ADMIN |
|--------------------------|:------:|:-------:|:-----:|
| Lecture catalogue        |   ✓    |    ✓    |   ✓   |
| Modification catalogue   |   ✗    |    ✓    |   ✓   |
| Gestion du stock         |   ✗    |    ✓    |   ✓   |
| Caisse (ventes)          |   ✓    |    ✓    |   ✓   |
| Historique des ventes    |   ✓    |    ✓    |   ✓   |
| Gestion des utilisateurs |   ✗    |    ✗    |   ✓   |

---

## Guide de Démarrage pour Débutants (Pas à Pas)

Ce guide est destiné aux personnes qui découvrent le projet et veulent le faire fonctionner localement sans connaissances approfondies en Docker ou en programmation.

### Étape 1 : Installer Docker Desktop
Avant de commencer, vous devez installer **Docker Desktop** sur votre machine :
1. Téléchargez-le pour votre système d'exploitation (Windows, macOS ou Linux) sur [docker.com](https://www.docker.com/products/docker-desktop/).
2. Lancez l'application Docker Desktop et assurez-vous que le service Docker est actif (l'icône de baleine en bas à gauche de la fenêtre de Docker Desktop doit être verte).

### Étape 2 : Récupérer le code du projet
Ouvrez votre terminal (Terminal sous macOS/Linux ou Invite de commande/PowerShell sous Windows) et exécutez ces commandes :
```bash
# Télécharger le projet
git clone https://github.com/ACHRAF-KHAIROUNI/vitalstock-smart-pharmacy-assistant.git

# Se déplacer dans le répertoire du projet
cd vitalstock-smart-pharmacy-assistant
```

### Étape 3 : Configurer les Variables Secrètes (Fichier `.env`)
Certaines informations sensibles (comme la clé de l'assistant médical IA) ne sont pas stockées publiquement sur GitHub pour des raisons de sécurité.
1. À la racine du dossier `vitalstock-smart-pharmacy-assistant`, créez une copie du fichier `.env.example` et renommez-la en `.env` :
   * **Commande** : `cp .env.example .env` (ou faites un copier-coller classique via votre explorateur de fichiers).
2. Ouvrez le fichier `.env` nouvellement créé avec un éditeur de texte (Bloc-notes, VS Code, etc.).
3. Renseignez votre clé API Gemini personnelle sur la ligne correspondante :
   ```env
   GEMINI_API_KEY=votre_cle_api_ici
   ```

### Étape 4 : Lancer l'application
Toujours dans votre terminal à la racine du projet, exécutez la commande suivante pour tout construire et démarrer :
```bash
docker-compose up --build -d
```
* **Que se passe-t-il à ce moment ?**
  1. Docker télécharge et prépare les environnements pour exécuter MySQL (Base de données) et Spring Boot (Backend + Frontend intégré).
  2. Le serveur va automatiquement amorcer la base de données avec **tous les produits réels, catégories, ventes passées et comptes utilisateurs** configurés.
  3. L'assistant médical IA est lié de manière sécurisée avec le modèle `gemini-3.1-flash-lite`.
  4. Les images des boîtes de médicaments sont automatiquement initialisées et rendues disponibles sur la vitrine.

### Étape 5 : Accéder à l'application
Une fois la construction terminée (compter 1 à 2 minutes lors de la première exécution) :
* Ouvrez votre navigateur internet et accédez à : **[http://localhost:8080](http://localhost:8080)**
* Pour vous connecter à l'espace de caisse ou de gestion (lien "Accès Portail Personnel" tout en bas de la page) :
  * **Identifiant** : `admin` | **Mot de passe** : `admin` (ou `manager`/`manager`, `vendeur`/`vendeur`).

---

## Auteur & Portefeuille

Développé par **Achraf Khairouni**. Retrouvez mes réalisations et mon parcours professionnel sur mes portefeuilles :
* 🌐 [achraf.khairouni.info](https://achraf.khairouni.info/)
* 🌐 [achraf.khairouni.com](https://achraf.khairouni.com/)

---

## Licence

Projet académique — Usage éducatif uniquement.
