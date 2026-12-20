package com.roamly.backend.dto;

public record DestinationPlaceResponse(
    Long id,
    String name,
    String image,
    String description,
    Integer displayOrder
) {}
