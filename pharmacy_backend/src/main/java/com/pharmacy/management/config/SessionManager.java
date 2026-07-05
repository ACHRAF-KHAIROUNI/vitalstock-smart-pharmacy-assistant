package com.pharmacy.management.config;

import com.pharmacy.management.model.User;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public class SessionManager {
    private static final Map<String, User> activeSessions = new ConcurrentHashMap<>();

    public static void createSession(String token, User user) {
        activeSessions.put(token, user);
    }

    public static User getUser(String token) {
        if (token == null) return null;
        if (token.startsWith("Bearer ")) {
            token = token.substring(7);
        }
        return activeSessions.get(token);
    }

    public static void removeSession(String token) {
        if (token != null) {
            if (token.startsWith("Bearer ")) {
                token = token.substring(7);
            }
            activeSessions.remove(token);
        }
    }
}
