package com.roamly.backend.controller;

import com.roamly.backend.entity.DestinationPlace;
import com.roamly.backend.service.DestinationPlaceService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/destinations/{destinationId}/places")
public class AdminDestinationPlaceController {

    private final DestinationPlaceService placeService;

    public AdminDestinationPlaceController(
            DestinationPlaceService placeService) {
        this.placeService = placeService;
    }

    // Add a place to a destination
    @PostMapping
    public ResponseEntity<DestinationPlace> addPlace(
            @PathVariable Long destinationId,
            @RequestBody DestinationPlace place) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(placeService.addPlace(destinationId, place));
    }

    // Update a destination place
    @PutMapping("/{placeId}")
    public ResponseEntity<DestinationPlace> updatePlace(
            @PathVariable Long destinationId,
            @PathVariable Long placeId,
            @RequestBody DestinationPlace place) {

        return ResponseEntity.ok(
                placeService.updatePlace(placeId, place)
        );
    }

    // Delete a destination place
    @DeleteMapping("/{placeId}")
    public ResponseEntity<Void> deletePlace(
            @PathVariable Long destinationId,
            @PathVariable Long placeId) {

        placeService.deletePlace(placeId);

        return ResponseEntity.noContent().build();
    }
}
