package com.roamly.backend.dto;

public record LoginResponse(
        String message,
        String token,
        String firstName,
        String lastName,
        String email,
        String role
) {
}

