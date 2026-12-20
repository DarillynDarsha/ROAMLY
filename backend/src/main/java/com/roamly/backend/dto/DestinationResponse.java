package com.roamly.backend.dto;

import java.math.BigDecimal;
import java.util.List;

public record DestinationResponse(
    Long id,
    String name,
    String country,
    String region,
    String category,
    String image,
    BigDecimal price,
    String duration,
    String description,
    List<String> highlights,
    List<DestinationPlaceResponse> places,
    boolean featured
) {}
