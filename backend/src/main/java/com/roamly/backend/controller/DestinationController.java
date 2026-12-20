package com.roamly.backend.controller;

import com.roamly.backend.dto.DestinationResponse;
import com.roamly.backend.service.DestinationService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/destinations")
public class DestinationController {

    private final DestinationService destinationService;

    public DestinationController(DestinationService destinationService) {
        this.destinationService = destinationService;
    }

    // Get all destinations
    @GetMapping
    public ResponseEntity<List<DestinationResponse>> getAllDestinations() {

        return ResponseEntity.ok(
                destinationService.getAllDestinationResponses()
        );
    }

    // Get destination by ID
    @GetMapping("/{id}")
    public ResponseEntity<DestinationResponse> getDestinationById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                destinationService.getDestinationResponseById(id)
        );
    }
}
