package com.roamly.backend.controller;

import com.roamly.backend.entity.DestinationPlace;
import com.roamly.backend.service.DestinationPlaceService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/destinations/{destinationId}/places")
public class DestinationPlaceController {

    private final DestinationPlaceService placeService;

    public DestinationPlaceController(DestinationPlaceService placeService) {
        this.placeService = placeService;
    }

    // Get all places belonging to a destination
    @GetMapping
    public ResponseEntity<List<DestinationPlace>> getPlaces(
            @PathVariable Long destinationId) {

        return ResponseEntity.ok(
                placeService.getPlacesByDestination(destinationId)
        );
    }
}
