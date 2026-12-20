package com.roamly.backend.controller;

import com.roamly.backend.dto.AdminTravelPackageRequest;
import com.roamly.backend.entity.*;
import com.roamly.backend.service.TravelPackageService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/packages")
public class AdminTravelPackageController {

    private final TravelPackageService packageService;

    public AdminTravelPackageController(TravelPackageService packageService) {
        this.packageService = packageService;
    }

    // GET ALL PACKAGES
    @GetMapping
    public ResponseEntity<List<TravelPackage>> getAllPackages() {
        return ResponseEntity.ok(packageService.getAllPackages());
    }

    // GET PACKAGE BY ID
    @GetMapping("/{id}")
    public ResponseEntity<TravelPackage> getPackageById(
            @PathVariable Long id) {

        return ResponseEntity.ok(packageService.getPackageById(id));
    }

    // CREATE PACKAGE
    @PostMapping
    public ResponseEntity<TravelPackage> createPackage(
            @RequestBody AdminTravelPackageRequest request) {

        TravelPackage travelPackage = mapRequest(request);

        return ResponseEntity.ok(
                packageService.createPackage(travelPackage)
        );
    }

    // UPDATE PACKAGE
    @PutMapping("/{id}")
    public ResponseEntity<TravelPackage> updatePackage(
            @PathVariable Long id,
            @RequestBody AdminTravelPackageRequest request) {

        TravelPackage travelPackage = mapRequest(request);

        return ResponseEntity.ok(
                packageService.updatePackage(id, travelPackage)
        );
    }

    // DELETE PACKAGE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePackage(
            @PathVariable Long id) {

        packageService.deletePackage(id);

        return ResponseEntity.noContent().build();
    }

    // MAP REQUEST DTO TO ENTITY
    private TravelPackage mapRequest(AdminTravelPackageRequest request) {

        TravelPackage travelPackage = new TravelPackage();

        travelPackage.setSlug(request.getSlug());
        travelPackage.setTitle(request.getTitle());

        Destination destination = new Destination();
        destination.setId(request.getDestinationId());

        travelPackage.setDestination(destination);
        travelPackage.setDestinationName(request.getDestinationName());

        travelPackage.setCountry(request.getCountry());
        travelPackage.setRegion(request.getRegion());
        travelPackage.setCategory(request.getCategory());
        travelPackage.setImage(request.getImage());
        travelPackage.setDescription(request.getDescription());
        travelPackage.setFeatured(request.isFeatured());
        travelPackage.setTag(request.getTag());

        if (request.getDurations() != null) {
            for (var item : request.getDurations()) {
                PackageDuration duration = new PackageDuration();
                duration.setDuration(item.getDuration());
                duration.setPricePerPerson(item.getPricePerPerson());
                duration.setDisplayOrder(item.getDisplayOrder());

                travelPackage.getDurations().add(duration);
            }
        }

        if (request.getHighlights() != null) {
            for (var item : request.getHighlights()) {
                PackageHighlight highlight = new PackageHighlight();
                highlight.setHighlight(item.getHighlight());
                highlight.setDisplayOrder(item.getDisplayOrder());

                travelPackage.getHighlights().add(highlight);
            }
        }

        if (request.getInclusions() != null) {
            for (var item : request.getInclusions()) {
                PackageInclusion inclusion = new PackageInclusion();
                inclusion.setInclusion(item.getInclusion());
                inclusion.setDisplayOrder(item.getDisplayOrder());

                travelPackage.getInclusions().add(inclusion);
            }
        }

        if (request.getExclusions() != null) {
            for (var item : request.getExclusions()) {
                PackageExclusion exclusion = new PackageExclusion();
                exclusion.setExclusion(item.getExclusion());
                exclusion.setDisplayOrder(item.getDisplayOrder());

                travelPackage.getExclusions().add(exclusion);
            }
        }

        return travelPackage;
    }
}
