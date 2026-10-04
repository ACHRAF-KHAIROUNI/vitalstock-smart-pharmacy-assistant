# VitalStock — Assistant Intelligent de Pharmacie & Système de Gestion Officinale

<p align="center">
  <img src="./main.png" alt="VitalStock - Interface de Caisse et Gestion de Pharmacie" width="100%" style="border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.15);" />
</p>

<p align="center">
  <a href="https://youtu.be/ck6D08WXZIU"><img src="https://img.shields.io/badge/YouTube-Regarder_la_D%C3%A9mo-red?style=for-the-badge&logo=youtube&logoColor=white" alt="YouTube Demo" /></a>
  <a href="https://github.com/ACHRAF-KHAIROUNI/vitalstock-smart-pharmacy-assistant"><img src="https://img.shields.io/badge/GitHub-Repo-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Repo" /></a>
  <img src="https://img.shields.io/badge/Java-21_LTS-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white" alt="Java 21" />
  <img src="https://img.shields.io/badge/Spring_Boot-3.3.0-6DB33F?style=for-the-badge&logo=springboot&logoColor=white" alt="Spring Boot 3" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL 8" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker Compose" />
  <img src="https://img.shields.io/badge/Google_Gemini-IA_M%C3%A9dicale-8E75C2?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini AI" />
</p>

---

## 📺 Démonstration Vidéo

Découvrez **VitalStock** en action à travers une présentation vidéo complète illustrant le parcours client, l'assistant médical IA, la gestion des stocks, la caisse enregistreuse et le tableau de bord analytique :

<p align="center">
  <a href="https://youtu.be/ck6D08WXZIU" target="_blank">
    <img src="https://img.youtube.com/vi/ck6D08WXZIU/maxresdefault.jpg" alt="Démonstration Vidéo VitalStock" width="85%" style="border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.2);" />
  </a>
</p>

<p align="center">
  ▶️ <strong><a href="https://youtu.be/ck6D08WXZIU" target="_blank">Cliquez ici pour visionner la démonstration sur YouTube (1080p HD)</a></strong>
</p>

---

## Sommaire

- [Présentation Générale](#-présentation-générale)
- [Fonctionnalités Clés](#-fonctionnalités-clés)
- [Architecture du Système](#-architecture-du-système)
- [Technologies Utilisées](#-technologies-utilisées)
- [Schéma de la Base de Données](#-schéma-de-la-base-de-données)
- [Diagramme de Classes](#-diagramme-de-classes)
- [Diagramme d'Architecture et Flux](#-diagramme-darchitecture-et-flux)
- [Matrice des Droits et Sécurité (RBAC)](#-matrice-des-droits-et-sécurité-rbac)
- [API REST Endpoints](#-api-rest-endpoints)
- [Prérequis](#-prérequis)
- [Installation et Démarrage Rapide](#-installation-et-démarrage-rapide)
- [Guide de Démarrage Débutant (Pas à Pas)](#-guide-de-démarrage-débutant-pas-à-pas)
- [Variables d'Environnement](#-variables-denvironnement)
- [Structure du Projet](#-structure-du-projet)
- [Auteur & Contact](#-auteur--contact)
- [Licence](#-licence)

---

## 🌟 Présentation Générale

**VitalStock** est une solution logicielle moderne et complète dédiée à la gestion d'une officine pharmaceutique. Conçue selon les standards de l'industrie logicielle, l'application allie la robustesse d'un backend **Java 21 / Spring Boot 3** à la fluidité et l'élégance d'une interface **React 19 / TypeScript / Tailwind CSS 4**, le tout renforcé par un **Assistant Médical IA** propulsé par les modèles Google Gemini.

### Objectifs Principaux :
1. **Optimisation des flux de vente** : Caisse tactile rapide, gestion du panier avec calcul automatique HT/TTC/TVA et impression instantanée de tickets de caisse.
2. **Gestion rigoureuse du stock** : Alertes de stock critique, suivi des dates de péremption par lot et traçabilité complète des mouvements (entrées, sorties, ajustements).
3. **Assistance intelligente aux patients** : Vitrine interactive intégrant un agent conversationnel médical pour renseigner sur les disponibilités et prodiguer des conseils de santé préventifs.
4. **Pilotage stratégique** : Métriques en temps réel, chiffre d'affaires, panier moyen et suivi de performance.

---

## 🚀 Fonctionnalités Clés

### 🌐 1. Vitrine Publique & Assistant IA (Espace Client)
- **Catalogue en ligne transparent** : Recherche instantanée par nom, molécule, code-barres ou catégorie avec statut de disponibilité (*En stock*, *Rupture*).
- **Assistant Médical IA Intégré (Google Gemini)** :
  - Conseils d'usage et posologies générales.
  - Vérification en direct des stocks réels de l'officine grâce à l'enrichissement contextuel sécurisé via le backend.
  - Recommandation d'orientation vers un praticien de santé en cas de symptômes sévères.
- **Accès sécurisé pour le personnel** : Lien direct et discret vers le portail d'administration et de vente.

### 💳 2. Caisse Enregistreuse & Facturation (Point de Vente)
- Interface de vente ergonomique avec recherche rapide et filtrage par catégorie.
- Panier dynamique : modification des quantités, suppression, calcul automatique du sous-total HT, TVA (20%) et total TTC.
- Gestion des patients : vente anonyme ou enregistrement nominatif avec détails d'ordonnance.
- **Impression thermique / facture A4** : Module d'impression stylisé intégré respectant les standards comptables.

### 📦 3. Gestion Avancée du Stock & Péremptions
- Fiches produits complètes : nom, catégorie, code-barres, prix d'achat/vente, quantité en stock, seuil d'alerte minimal, date de péremption et photo.
- **Gestion fine par lot** : Possibilité d'avoir plusieurs lots d'un même produit avec des dates d'expiration distinctes.
- **Journal de traçabilité** : Historique inaltérable de chaque mouvement de stock (Entrée fournisseur, Vente en caisse, Ajustement d'inventaire).

### 📊 4. Tableau de Bord Analytique
- Chiffre d'affaires global et quotidien.
- Panier moyen et volume de transactions.
- Indicateurs d'alerte visuels pour les ruptures de stock imminentes et produits approchant de la péremption.

### 👥 5. Administration & Contrôle d'Accès (RBAC)
- Gestion multi-utilisateurs avec rôles hiérarchisés :
  - **ADMIN** : Contrôle total (produits, stock, caisse, statistiques, gestion des comptes).
  - **MANAGER** : Gestion opérationnelle (catalogue, stocks, réapprovisionnement, statistiques, caisse).
  - **SELLER (Vendeur)** : Caisse, encaissement, consultation du catalogue et historique des ventes.
- Authentification par jeton UUID de session sécurisé.

---

## 🏛️ Architecture du Système

Le projet repose sur une architecture **3-tiers conteneurisée**, assurant scalabilité, isolation et maintenabilité :

```
┌────────────────────────────────────────────────────────────────────────┐
│                          NAVIGATEUR CLIENT                             │
│       React 19 + TypeScript + Vite + Tailwind CSS 4 + Lucide Icons     │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Requêtes HTTP REST / JSON
                                    │ (Header: Authorization: Bearer <UUID>)
┌───────────────────────────────────▼────────────────────────────────────┐
│                    SERVEUR D'APPLICATION (Spring Boot 3.3)             │
│  ┌───────────────────────┐ ┌──────────────────────┐ ┌───────────────┐  │
│  │ SecurityInterceptor   │ │ SessionManager       │ │ Controllers   │  │
│  │ (Validation RBAC)     │ │ (Tokens UUID Mémoire)│ │ REST          │  │
│  └───────────────────────┘ └──────────────────────┘ └───────┬───────┘  │
│  ┌───────────────────────┐ ┌──────────────────────┐         │          │
│  │ ChatController (Proxy)│ │ FileStorageService   │         │          │
│  │ Context-Enriched AI   │ │ (Upload d'images)    │         ▼          │
│  └───────────┬───────────┘ └──────────┬───────────┘ ┌───────────────┐  │
│              │                        │             │ JPA / Service │  │
└──────────────┼────────────────────────┼─────────────┼───────┬───────┘──┘
               │ HTTPS (Clé API secrète)│ Volume Disque       │ JDBC
               ▼                        ▼                     ▼
┌─────────────────────────┐  ┌────────────────────┐  ┌───────────────────┐
│    Google Gemini API    │  │  uploads/images/   │  │  MySQL 8.0 Engine │
│  (Modèle IA Générative) │  │  (Images Produits) │  │   (pharmacy_db)   │
└─────────────────────────┘  └────────────────────┘  └───────────────────┘
```

---

## 🛠️ Technologies Utilisées

| Domaine | Technologie | Rôle & Description |
|---|---|---|
| **Backend** | **Java 21 (LTS)** | Langage moderne bénéficiant des dernières optimisations de la JVM |
| **Backend** | **Spring Boot 3.3.0** | Framework d'entreprise pour la création de l'API REST robuste |
| **Backend** | **Spring Data JPA / Hibernate 6** | ORM pour le mapping objet-relationnel et la persistance |
| **Backend** | **Spring Validation & Lombok** | Validation déclarative des DTOs et simplification du code |
| **Frontend** | **React 19.2** | Bibliothèque UI réactive de dernière génération |
| **Frontend** | **TypeScript 6.0** | Typage statique garantissant la sûreté et la maintenabilité du code |
| **Frontend** | **Vite 8.1** | Outil de build ultra-rapide et serveur de développement HMR |
| **Frontend** | **Tailwind CSS 4.3** | Moteur de styles utilitaire moderne haute performance |
| **Frontend** | **Lucide React** | Jeu complet d'icônes vectorielles épurées |
| **Frontend** | **Axios** | Client HTTP pour la communication asynchrone avec l'API REST |
| **Base de Données** | **MySQL 8.0** | SGBD relationnel avec contraintes d'intégrité strictes |
| **Intelligence Artificielle** | **Google Gemini API** | Modèle LLM (`gemini-3.1-flash-lite` / `gemini-2.0-flash`) avec injection de contexte métier |
| **Conteneurisation** | **Docker & Docker Compose** | Orchestration multi-conteneurs pour déploiement reproductible |

---

## 🗄️ Schéma de la Base de Données

```mermaid
erDiagram
    CATEGORIES ||--o{ PRODUCTS : "classe"
    PRODUCTS ||--o{ SALE_ITEMS : "est vendu dans"
    SALES ||--|{ SALE_ITEMS : "comporte"
    PRODUCTS ||--o{ STOCK_MOVEMENTS : "subit"

    CATEGORIES {
        bigint id PK
        varchar name UK
        varchar description
    }

    PRODUCTS {
        bigint id PK
        varchar name
        text description
        varchar barcode
        decimal price
        int stock_quantity
        int min_stock_alert
        date expiry_date
        varchar image_url
        bigint category_id FK
    }

    SALES {
        bigint id PK
        datetime sale_date
        varchar client_name
        text prescription_details
        decimal total_amount
    }

    SALE_ITEMS {
        bigint id PK
        bigint sale_id FK
        bigint product_id FK
        int quantity
        decimal unit_price
    }

    STOCK_MOVEMENTS {
        bigint id PK
        bigint product_id FK
        varchar type
        int quantity
        varchar description
        datetime movement_date
    }

    USERS {
        bigint id PK
        varchar username UK
        varchar password
        varchar full_name
        varchar role
    }
```

---

## 📐 Diagramme de Classes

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
    Product "1" --> "*" SaleItem : présent dans
    Product "1" --> "*" StockMovement : tracé par
    Sale "1" --> "*" SaleItem : détaille
```

---

## 🔄 Diagramme d'Architecture et Flux

```mermaid
sequenceDiagram
    autonumber
    actor Patient as Patient / Client
    actor Pharmacien as Pharmacien / Vendeur
    participant Web as React 19 Frontend
    participant API as Spring Boot Backend
    participant Gemini as Google Gemini AI
    participant DB as MySQL 8.0

    %% Flux Assistant IA
    Note over Patient, Gemini: Interaction avec l'Assistant Médical IA
    Patient->>Web: Pose une question médicale / demande un stock
    Web->>API: POST /api/chat { message }
    API->>DB: Récupère les catégories et stocks actuels
    DB-->>API: Données catalogue en temps réel
    API->>Gemini: Envoie le prompt système + contexte officine + message
    Gemini-->>API: Réponse médicale et disponibilité
    API-->>Web: Renvoie la réponse formatée
    Web-->>Patient: Affichage interactif dans la bulle de chat

    %% Flux Caisse
    Note over Pharmacien, DB: Processus d'Encaissement en Caisse
    Pharmacien->>Web: Scan/Sélectionne les médicaments
    Pharmacien->>Web: Valide le panier & informations patient
    Web->>API: POST /api/sales (Token Bearer)
    API->>API: Vérifie la session & rôle utilisateur
    API->>DB: Décrémente le stock produit
    API->>DB: Enregistre le StockMovement (SORTIE)
    API->>DB: Insère la vente et les SaleItems
    DB-->>API: Confirmation transactionnelle
    API-->>Web: Vente validée avec ID
    Web->>Pharmacien: Génération et impression du ticket de caisse
```

---

## 🔒 Matrice des Droits et Sécurité (RBAC)

L'application implémente un contrôle d'accès basé sur les rôles (**Role-Based Access Control**) vérifié à chaque requête via un intercepteur Spring Boot (`SecurityInterceptor`).

| Fonctionnalité / Module | Public | SELLER (Vendeur) | MANAGER | ADMIN |
|---|:---:|:---:|:---:|:---:|
| Consultation de la vitrine et produits | ✅ | ✅ | ✅ | ✅ |
| Assistant Médical IA (Chat) | ✅ | ✅ | ✅ | ✅ |
| Caisse & Enregistrement des ventes | ❌ | ✅ | ✅ | ✅ |
| Consultation de l'historique des ventes | ❌ | ✅ | ✅ | ✅ |
| Réimpression des factures de vente | ❌ | ✅ | ✅ | ✅ |
| Gestion des produits (Création, Édition, Suppression) | ❌ | ❌ | ✅ | ✅ |
| Gestion des catégories | ❌ | ❌ | ✅ | ✅ |
| Gestion des stocks & réapprovisionnement | ❌ | ❌ | ✅ | ✅ |
| Consultation de la traçabilité des mouvements | ❌ | ❌ | ✅ | ✅ |
| Tableau de bord analytique et statistiques financières | ❌ | ❌ | ✅ | ✅ |
| Gestion des comptes utilisateurs (CRUD utilisateurs) | ❌ | ❌ | ❌ | ✅ |

---

## 🔌 API REST Endpoints

### 🔐 Authentification
| Méthode | Endpoint | Description | Accès requis |
|---|---|---|---|
| `POST` | `/api/auth/login` | Connexion utilisateur (retourne un token UUID) | Public |
| `POST` | `/api/auth/logout` | Déconnexion et invalidation du token | Authentifié |

### 🤖 Assistant IA & Santé
| Méthode | Endpoint | Description | Accès requis |
|---|---|---|---|
| `POST` | `/api/chat` | Proxy IA Gemini enrichi avec l'inventaire en direct | Public |
| `GET` | `/api/health` | Vérification de la disponibilité de l'API | Public |

### 💊 Produits & Médicaments
| Méthode | Endpoint | Description | Accès requis |
|---|---|---|---|
| `GET` | `/api/products` | Lister tous les produits du catalogue | Public |
| `GET` | `/api/products/{id}` | Consulter la fiche détaillée d'un médicament | Public |
| `POST` | `/api/products` | Créer un médicament (avec image multipart) | MANAGER, ADMIN |
| `PUT` | `/api/products/{id}` | Mettre à jour les informations d'un médicament | MANAGER, ADMIN |
| `DELETE` | `/api/products/{id}` | Supprimer un médicament du catalogue | MANAGER, ADMIN |

### 🏷️ Catégories
| Méthode | Endpoint | Description | Accès requis |
|---|---|---|---|
| `GET` | `/api/categories` | Lister toutes les familles de médicaments | Public |
| `POST` | `/api/categories` | Ajouter une nouvelle catégorie | MANAGER, ADMIN |
| `DELETE` | `/api/categories/{id}` | Supprimer une catégorie existante | MANAGER, ADMIN |

### 🛒 Ventes & Caisse
| Méthode | Endpoint | Description | Accès requis |
|---|---|---|---|
| `GET` | `/api/sales` | Historique exhaustif des ventes enregistrées | SELLER, MANAGER, ADMIN |
| `POST` | `/api/sales` | Valider une vente, décrémenter le stock et créer les lignes | SELLER, MANAGER, ADMIN |

### 📦 Mouvements de Stock
| Méthode | Endpoint | Description | Accès requis |
|---|---|---|---|
| `GET` | `/api/stock-movements` | Consulter le journal de traçabilité des mouvements | MANAGER, ADMIN |

### 👤 Gestion des Utilisateurs
| Méthode | Endpoint | Description | Accès requis |
|---|---|---|---|
| `GET` | `/api/users` | Lister les utilisateurs du système | ADMIN |
| `POST` | `/api/users` | Créer un nouveau compte utilisateur | ADMIN |
| `PUT` | `/api/users/{id}` | Mettre à jour un compte ou son rôle | ADMIN |
| `DELETE` | `/api/users/{id}` | Désactiver / supprimer un compte | ADMIN |

---

## 📋 Prérequis

Pour exécuter le projet dans des conditions optimales, assurez-vous d'avoir installé sur votre machine :

- **Docker Desktop** (version 24+ recommandée avec Docker Compose).
- **Git** pour cloner le dépôt.
- *(Optionnel pour le développement hors conteneur)* :
  - **Java 21 JDK**
  - **Node.js 18+** et **npm**
  - **MySQL Server 8.0**

---

## ⚡ Installation et Démarrage Rapide

### 1. Cloner le Dépôt

```bash
git clone https://github.com/ACHRAF-KHAIROUNI/vitalstock-smart-pharmacy-assistant.git
cd vitalstock-smart-pharmacy-assistant
```

### 2. Configurer l'Environnement

Créez le fichier de configuration locale à partir de l'exemple :

```bash
cp .env.example .env
```

Ouvrez `.env` et ajoutez votre clé API Google Gemini :
```env
GEMINI_API_KEY=AIzaSy...votre_cle_ici
```
> *(Vous pouvez obtenir gratuitement une clé sur [Google AI Studio](https://aistudio.google.com/)).*

### 3. Lancer l'Application via Docker Compose

```bash
docker-compose up --build -d
```

### 4. Accéder à VitalStock

Rendez-vous simplement dans votre navigateur sur :
👉 **[http://localhost:8080](http://localhost:8080)**

---

## 📖 Guide de Démarrage Débutant (Pas à Pas)

Ce guide est pensé pour les personnes souhaitant tester le projet de A à Z sans expérience préalable en ligne de commande :

### Étape 1 : Télécharger et Démarrer Docker Desktop
1. Téléchargez Docker Desktop gratuitement sur [docker.com](https://www.docker.com/products/docker-desktop/).
2. Installez-le en suivant les invites à l'écran et redémarrez votre ordinateur si demandé.
3. Lancez Docker Desktop. L'icône en bas à gauche doit être verte (**Engine running**).

### Étape 2 : Récupérer le Projet
1. Ouvrez votre terminal (PowerShell sous Windows, Terminal sous macOS/Linux).
2. Tapez la commande suivante :
   ```bash
   git clone https://github.com/ACHRAF-KHAIROUNI/vitalstock-smart-pharmacy-assistant.git
   cd vitalstock-smart-pharmacy-assistant
   ```

### Étape 3 : Créer le Fichier `.env`
1. Faites une copie du fichier `.env.example` et nommez-la `.env` :
   - Sous PowerShell / Bash : `cp .env.example .env`
2. Ouvrez ce fichier `.env` avec le Bloc-notes ou VS Code.
3. Remplacez la valeur de `GEMINI_API_KEY` par votre clé personnelle Google Gemini.

### Étape 4 : Déployer en 1 Seule Ligne
Dans votre terminal, lancez :
```bash
docker-compose up --build -d
```
Docker va automatiquement :
- Initialiser la base de données MySQL 8 avec toutes les tables nécessaires.
- Insérer le jeu de données initial (catégories, médicaments avec photos, historique des ventes).
- Compiler le backend Spring Boot et servir l'interface React 19.

### Étape 5 : Connexion et Comptes de Démonstration

Accédez à **[http://localhost:8080](http://localhost:8080)**.
Pour vous connecter aux modules internes (Caisse, Stocks, Admin), cliquez sur **"Accès Portail Personnel"** au bas de la page :

| Rôle | Nom d'utilisateur | Mot de passe | Accès disponible |
|---|---|---|---|
| **Administrateur** | `admin` | `admin` | Accès absolu à tous les modules |
| **Manager** | `manager` | `manager` | Catalogue, Stocks, Alertes, Caisse, Stats |
| **Vendeur** | `vendeur` | `vendeur` | Caisse de vente & Historique |

---

## ⚙️ Variables d'Environnement

Le fichier `.env` à la racine centralise la configuration des services :

| Variable | Description | Valeur par défaut |
|---|---|---|
| `MYSQL_ROOT_PASSWORD` | Mot de passe administrateur MySQL | `rootpassword` |
| `MYSQL_DATABASE` | Nom de la base de données | `pharmacy_db` |
| `MYSQL_USER` | Utilisateur applicatif MySQL | `pharmacy_user` |
| `MYSQL_PASSWORD` | Mot de passe de l'utilisateur MySQL | `pharmacy_password` |
| `SPRING_DATASOURCE_URL` | Chaîne de connexion JDBC | `jdbc:mysql://pharmacy-db:3306/pharmacy_db` |
| `SPRING_DATASOURCE_USERNAME` | Nom d'utilisateur JDBC | `pharmacy_user` |
| `SPRING_DATASOURCE_PASSWORD` | Mot de passe JDBC | `pharmacy_password` |
| `SPRING_JPA_HIBERNATE_DDL_AUTO`| Comportement Hibernate DDL | `update` |
| `CORS_ALLOWED_ORIGINS` | Domaines autorisés pour les requêtes CORS | `*` |
| `GEMINI_API_KEY` | Clé d'API secrète Google Gemini | *(Requis)* |
| `GEMINI_MODEL` | Modèle d'intelligence artificielle | `gemini-3.1-flash-lite` |

---

## 📁 Structure du Projet

```
vitalstock-smart-pharmacy-assistant/
├── docker-compose.yml              # Configuration d'orchestration Docker
├── .env.example                    # Modèle des variables d'environnement
├── .gitignore                      # Règles d'exclusion Git
├── main.png                        # Image de présentation principale du système
├── README.md                       # Documentation officielle complète
│
├── pharmacy_backend/               # Service Backend Spring Boot 3.3
│   ├── Dockerfile                  # Construction multi-stage du conteneur
│   ├── pom.xml                     # Dépendances Maven (Java 21, JPA, Validation)
│   ├── init_uploads/images/        # Catalogue d'images de médicaments par défaut
│   └── src/main/
│       ├── java/com/pharmacy/management/
│       │   ├── ManagementApplication.java    # Classe principale d'amorçage
│       │   ├── config/                       # CORS, Session, Sécurité & DataLoader
│       │   ├── controller/                   # Endpoints REST (Auth, Chat, Products, Sales...)
│       │   ├── model/                        # Entités JPA (Product, Category, Sale, User...)
│       │   ├── repository/                   # Repositories Spring Data JPA
│       │   ├── service/                      # Logique métier & manipulation de fichiers
│       │   └── exception/                    # Gestion centralisée des erreurs HTTP
│       └── resources/
│           ├── application.properties        # Propriétés de configuration Spring Boot
│           └── static/                       # Bundle de production du frontend React
│
└── pharmacy_frontend/              # Application Client React 19 + TypeScript
    ├── package.json                # Dépendances Node.js (React 19, Lucide, Tailwind 4)
    ├── vite.config.ts              # Configuration du bundler Vite
    └── src/
        ├── App.tsx                 # Composant racine, routage et gestion d'état
        ├── components/             # Composants d'interface (Caisse, IA, Dashboard...)
        │   ├── LandingPage.tsx     # Vitrine publique pour les patients
        │   ├── MedicalAI.tsx       # Assistant conversationnel médical
        │   ├── SalesView.tsx       # Caisse enregistreuse & panier de vente
        │   ├── InvoicePrint.tsx    # Génération et impression du reçu de caisse
        │   ├── InventoryView.tsx   # Gestion des stocks et réapprovisionnements
        │   ├── CatalogView.tsx     # Gestion du catalogue de produits
        │   ├── StatsView.tsx       # Métriques et tableau de bord décisionnel
        │   ├── SalesHistory.tsx    # Historique et audit des ventes
        │   ├── StockMovementsLog.tsx # Journal de traçabilité des mouvements
        │   └── UserManagement.tsx  # Administration des comptes et rôles
        └── services/
            └── api.ts              # Client Axios centralisé et intercepteurs
```

---

## 👨‍💻 Auteur & Contact

Développé par **Achraf Khairouni**.

- 💼 **Portefeuille Professionnel** : [achraf.khairouni.info](https://achraf.khairouni.info/)
- 🌐 **Site Web & Réalisations** : [achraf.khairouni.com](https://achraf.khairouni.com/)
- 🐙 **Profil GitHub** : [@ACHRAF-KHAIROUNI](https://github.com/ACHRAF-KHAIROUNI)
- 📺 **Chaîne & Démonstration Vidéo** : [Visionner sur YouTube](https://youtu.be/ck6D08WXZIU)

---

## 📄 Licence

Ce projet est réalisé dans un cadre académique et professionnel à des fins éducatives et de démonstration technique.
Tous droits réservés © 2026 Achraf Khairouni.
