package com.pharmacy.management.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pharmacy.management.model.Category;
import com.pharmacy.management.model.Product;
import com.pharmacy.management.repository.CategoryRepository;
import com.pharmacy.management.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ChatController {

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.model}")
    private String geminiModel;

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ObjectMapper objectMapper;

    public ChatController(ProductRepository productRepository, CategoryRepository categoryRepository, ObjectMapper objectMapper) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.objectMapper = objectMapper;
    }

    @PostMapping("/chat")
    public ResponseEntity<?> chat(@RequestBody Map<String, Object> requestBody) {
        if (apiKey == null || apiKey.trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Clé API Gemini non configurée sur le serveur."));
        }

        try {
            // 1. Récupérer les catégories et produits pour le contexte
            List<Category> categories = categoryRepository.findAll();
            List<Product> products = productRepository.findAll();

            StringBuilder categoriesContext = new StringBuilder();
            for (Category c : categories) {
                categoriesContext.append("- ").append(c.getName()).append(": ")
                        .append(c.getDescription() != null ? c.getDescription() : "").append("\n");
            }

            StringBuilder productsContext = new StringBuilder();
            for (Product p : products) {
                String stockStatus = p.getStockQuantity() > 0 ? "Oui (Disponible)" : "Non (Rupture)";
                productsContext.append("- Nom: ").append(p.getName())
                        .append(", Catégorie: ").append(p.getCategory() != null ? p.getCategory().getName() : "N/A")
                        .append(", Prix Public: ").append(p.getPrice()).append(" DH")
                        .append(", Code-barres: ").append(p.getBarcode())
                        .append(", Description: ").append(p.getDescription() != null ? p.getDescription() : "Pas de description")
                        .append(", En Stock: ").append(stockStatus).append("\n");
            }

            String systemInstruction = "Tu es l'Assistant Médical & Pharmacien IA de la pharmacie VitalStock à Rabat.\n" +
                    "Tu as accès en temps réel à notre catalogue de produits et catégories:\n\n" +
                    "CATEGORIES DISPONIBLES EN COMPTOIR:\n" + categoriesContext + "\n" +
                    "MEDICAMENTS ACTUELLEMENT EN INVENTAIRE:\n" + productsContext + "\n" +
                    "CONSIGNES ET RESTRICTIONS ABSOLUES:\n" +
                    "1. Tu dois TOUJOURS répondre en français de façon claire, polie, et chaleureuse.\n" +
                    "2. Tu es un assistant MEDICAL et PHARMACEUTIQUE. Tu dois uniquement répondre aux questions relatives à la santé, la pharmacie, les conseils de médication courante, et aux produits de la pharmacie VitalStock.\n" +
                    "3. REGLE D'EXCLUSION CRITIQUE : Si la question de l'utilisateur ne concerne pas la médecine, les médicaments, la pharmacie, les catégories de notre stock, ou des questions de santé (ex: si l'utilisateur te demande de coder, d'écrire un poème général, de faire de la géographie, de traduire un texte non médical, ou de parler de politique), décline poliment et fermement en disant :\n" +
                      "   \"Désolé, je suis un assistant médical dédié uniquement à la pharmacie VitalStock. Je ne peux répondre qu'aux questions de santé et d'informations sur nos médicaments.\"\n" +
                    "4. Ne divulgue jamais les identifiants de lot internes (#LOT-ID) ou les seuils critiques de stock. Dis simplement si le produit est en stock ou en rupture.\n" +
                    "5. Rappelle de façon bienveillante que tes conseils ne remplacent jamais une consultation avec un médecin.";

            // 2. Construire le payload de Gemini à l'aide de Jackson
            ObjectNode payloadNode = objectMapper.createObjectNode();
            ArrayNode contentsNode = payloadNode.putArray("contents");

            // Turn 1: System Instruction
            ObjectNode turn1 = contentsNode.addObject();
            turn1.put("role", "user");
            turn1.setAll(createPartsNode(systemInstruction));

            // Turn 2: Model ACK
            ObjectNode turn2 = contentsNode.addObject();
            turn2.put("role", "model");
            turn2.setAll(createPartsNode("Compris. Je serai l'assistant médical exclusif de VitalStock et je refuserai de répondre à tout sujet en dehors de la pharmacie, de la santé et des médicaments de l'officine."));

            // Message history passed by frontend
            List<Map<String, String>> history = (List<Map<String, String>>) requestBody.get("history");
            if (history != null) {
                for (Map<String, String> msg : history) {
                    String sender = msg.get("sender");
                    String text = msg.get("text");
                    if (sender != null && text != null) {
                        ObjectNode turn = contentsNode.addObject();
                        turn.put("role", "bot".equalsIgnoreCase(sender) ? "model" : "user");
                        turn.setAll(createPartsNode(text));
                    }
                }
            }

            // 3. Effectuer l'appel réseau vers Gemini REST API
            String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + apiKey;
            String requestBodyJson = objectMapper.writeValueAsString(payloadNode);

            HttpClient client = HttpClient.newBuilder()
                    .connectTimeout(Duration.ofSeconds(10))
                    .build();

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBodyJson))
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                // Fallback to gemini-2.0-flash if main model fails
                if (!"gemini-2.0-flash".equals(geminiModel)) {
                    String fallbackUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + apiKey;
                    HttpRequest fallbackRequest = HttpRequest.newBuilder()
                            .uri(URI.create(fallbackUrl))
                            .header("Content-Type", "application/json")
                            .POST(HttpRequest.BodyPublishers.ofString(requestBodyJson))
                            .build();
                    response = client.send(fallbackRequest, HttpResponse.BodyHandlers.ofString());
                }
                
                if (response.statusCode() != 200) {
                    return ResponseEntity.status(response.statusCode())
                            .body(Map.of("error", "Erreur API Gemini: " + response.body()));
                }
            }

            // 4. Analyser le résultat de Gemini
            ObjectNode responseJson = (ObjectNode) objectMapper.readTree(response.body());
            String textResponse = responseJson
                    .path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")
                    .path(0)
                    .path("text")
                    .asText("Désolé, je ne parviens pas à formuler une réponse.");

            return ResponseEntity.ok(Map.of("response", textResponse));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors de la communication avec l'assistant IA : " + e.getMessage()));
        }
    }

    private ObjectNode createPartsNode(String text) {
        ObjectNode partsWrapper = objectMapper.createObjectNode();
        ArrayNode partsArray = partsWrapper.putArray("parts");
        ObjectNode textNode = partsArray.addObject();
        textNode.put("text", text);
        return partsWrapper;
    }
}
