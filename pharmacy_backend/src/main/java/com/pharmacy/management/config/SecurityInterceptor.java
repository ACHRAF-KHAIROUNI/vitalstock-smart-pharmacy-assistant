package com.pharmacy.management.config;

import com.pharmacy.management.model.User;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class SecurityInterceptor implements HandlerInterceptor {

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // Autoriser les requêtes OPTIONS (Preflight de CORS)
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }

        String uri = request.getRequestURI();
        String method = request.getMethod();

        // 1. Déclarer les routes publiques
        // GET /api/products, GET /api/categories, GET /api/status et POST /api/chat sont publics pour les clients
        if (uri.startsWith("/api/auth/login") || 
            uri.startsWith("/api/status") || 
            uri.startsWith("/api/chat") || 
            (uri.startsWith("/api/products") && "GET".equalsIgnoreCase(method)) ||
            (uri.startsWith("/api/categories") && "GET".equalsIgnoreCase(method))) {
            return true;
        }

        // 2. Extraire le token Authorization
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("Identification requise. Token de session manquant.");
            return false;
        }

        // 3. Valider la session
        User user = SessionManager.getUser(authHeader);
        if (user == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("Session expiree ou invalide. Veuillez vous reconnecter.");
            return false;
        }

        // 4. Verification des droits d'acces par Role (RBAC)
        String role = user.getRole();

        // Admin seulement pour la gestion des utilisateurs
        if (uri.startsWith("/api/users")) {
            if (!"ADMIN".equals(role)) {
                response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                response.getWriter().write("Acces refuse. Droits Administrateur requis.");
                return false;
            }
        }

        // Admin ou Manager pour la tracabilite et les mouvements
        if (uri.startsWith("/api/stock-movements")) {
            if (!"ADMIN".equals(role) && !"MANAGER".equals(role)) {
                response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                response.getWriter().write("Acces refuse. Droits Manager ou Administrateur requis.");
                return false;
            }
        }

        // Modificaton produits / categories (POST, PUT, DELETE) : Manager ou Admin requis
        if ((uri.startsWith("/api/products") || uri.startsWith("/api/categories")) && 
            ("POST".equalsIgnoreCase(method) || "PUT".equalsIgnoreCase(method) || "DELETE".equalsIgnoreCase(method))) {
            if (!"ADMIN".equals(role) && !"MANAGER".equals(role)) {
                response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                response.getWriter().write("Modification interdite. Droits Manager ou Administrateur requis.");
                return false;
            }
        }

        // Laisser passer le reste (ex: ventes / caisse) pour les vendeurs connectes
        return true;
    }
}
