package com.roamly.backend.controller;

import com.roamly.backend.dto.DestinationResponse;
import com.roamly.backend.entity.Destination;
import com.roamly.backend.service.DestinationService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/destinations")
public class AdminDestinationController {

    private final DestinationService destinationService;

    public AdminDestinationController(DestinationService destinationService) {
        this.destinationService = destinationService;
    }

    @GetMapping
    public ResponseEntity<List<DestinationResponse>> getAllDestinations() {
        return ResponseEntity.ok(
                destinationService.getAllDestinationResponses()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<DestinationResponse> getDestinationById(
            @PathVariable Long id) {
        return ResponseEntity.ok(
                destinationService.getDestinationResponseById(id)
        );
    }

    @PostMapping
    public ResponseEntity<DestinationResponse> createDestination(
            @RequestBody Destination destination) {

        Destination saved = destinationService.createDestination(destination);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                destinationService.getDestinationResponseById(saved.getId())
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<DestinationResponse> updateDestination(
            @PathVariable Long id,
            @RequestBody Destination destination) {

        destinationService.updateDestination(id, destination);

        return ResponseEntity.ok(
                destinationService.getDestinationResponseById(id)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDestination(
            @PathVariable Long id) {

        destinationService.deleteDestination(id);

        return ResponseEntity.noContent().build();
    }
}
