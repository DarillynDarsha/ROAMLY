package com.roamly.backend.controller;

import com.roamly.backend.entity.TravelPackage;
import com.roamly.backend.service.TravelPackageService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/packages")
public class TravelPackageController {

    private final TravelPackageService packageService;

    public TravelPackageController(TravelPackageService packageService) {
        this.packageService = packageService;
    }

    // Get all packages
    @GetMapping
    public ResponseEntity<List<TravelPackage>> getAllPackages() {

        return ResponseEntity.ok(
                packageService.getAllPackages()
        );
    }

    // Get package by ID
    @GetMapping("/{id}")
    public ResponseEntity<TravelPackage> getPackageById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                packageService.getPackageById(id)
        );
    }

    // Get package by slug
    @GetMapping("/slug/{slug}")
    public ResponseEntity<TravelPackage> getPackageBySlug(
            @PathVariable String slug) {

        return ResponseEntity.ok(
                packageService.getPackageBySlug(slug)
        );
    }

    // Get packages by destination
    @GetMapping("/destination/{destinationId}")
    public ResponseEntity<List<TravelPackage>> getPackagesByDestination(
            @PathVariable Long destinationId) {

        return ResponseEntity.ok(
                packageService.getPackagesByDestination(destinationId)
        );
    }

    // Get featured packages
    @GetMapping("/featured")
    public ResponseEntity<List<TravelPackage>> getFeaturedPackages() {

        return ResponseEntity.ok(
                packageService.getFeaturedPackages()
        );
    }
}
