package com.roamly.backend.service;

import com.roamly.backend.entity.*;
import com.roamly.backend.repository.DestinationRepository;
import com.roamly.backend.repository.TravelPackageRepository;

import org.hibernate.Hibernate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@Transactional
public class TravelPackageService {

    private static final int MAX_DURATION_DAYS = 30;

    private static final BigDecimal MAX_PRICE =
            new BigDecimal("9999999999.99");

    private final TravelPackageRepository packageRepository;
    private final DestinationRepository destinationRepository;

    public TravelPackageService(
            TravelPackageRepository packageRepository,
            DestinationRepository destinationRepository) {

        this.packageRepository = packageRepository;
        this.destinationRepository = destinationRepository;
    }

    // ============================================
    // GET PACKAGES
    // ============================================

    @Transactional(readOnly = true)
    public List<TravelPackage> getAllPackages() {

        List<TravelPackage> packages = packageRepository.findAll();

        packages.forEach(this::initializePackageDetails);

        return packages;
    }

    @Transactional(readOnly = true)
    public TravelPackage getPackageById(Long id) {

        TravelPackage travelPackage = packageRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Package not found with ID: " + id
                ));

        initializePackageDetails(travelPackage);

        return travelPackage;
    }

    @Transactional(readOnly = true)
    public TravelPackage getPackageBySlug(String slug) {

        TravelPackage travelPackage = packageRepository.findBySlug(slug)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Package not found with slug: " + slug
                ));

        initializePackageDetails(travelPackage);

        return travelPackage;
    }

    @Transactional(readOnly = true)
    public List<TravelPackage> getPackagesByDestination(Long destinationId) {

        if (!destinationRepository.existsById(destinationId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Destination not found"
            );
        }

        List<TravelPackage> packages =
                packageRepository.findByDestination_Id(destinationId);

        packages.forEach(this::initializePackageDetails);

        return packages;
    }

    @Transactional(readOnly = true)
    public List<TravelPackage> getFeaturedPackages() {

        List<TravelPackage> packages =
                packageRepository.findByFeaturedTrue();

        packages.forEach(this::initializePackageDetails);

        return packages;
    }

    // ============================================
    // INITIALIZE PACKAGE COLLECTIONS
    // ============================================

    private void initializePackageDetails(TravelPackage travelPackage) {

        if (travelPackage == null) {
            return;
        }

        Hibernate.initialize(travelPackage.getDurations());
        Hibernate.initialize(travelPackage.getHighlights());
        Hibernate.initialize(travelPackage.getInclusions());
        Hibernate.initialize(travelPackage.getExclusions());
    }

    // ============================================
    // CREATE PACKAGE
    // ============================================

    public TravelPackage createPackage(TravelPackage travelPackage) {

        validatePackage(travelPackage);

        if (packageRepository.existsBySlug(travelPackage.getSlug())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Package slug already exists"
            );
        }

        Long destinationId = getDestinationId(travelPackage);

        Destination destination = destinationRepository.findById(destinationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Destination not found"
                ));

        String displayDestination =
                resolveDisplayDestinationName(travelPackage, destination);

        travelPackage.setId(null);
        travelPackage.setDestination(destination);
        travelPackage.setDestinationName(displayDestination);

        prepareChildEntities(travelPackage);

        TravelPackage savedPackage =
                packageRepository.save(travelPackage);

        initializePackageDetails(savedPackage);

        return savedPackage;
    }

    // ============================================
    // UPDATE PACKAGE
    // ============================================

    public TravelPackage updatePackage(
            Long id,
            TravelPackage updatedPackage) {

        TravelPackage existingPackage = getPackageById(id);

        validatePackage(updatedPackage);

        packageRepository.findBySlug(updatedPackage.getSlug())
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Another package already uses this slug"
                    );
                });

        Long destinationId = getDestinationId(updatedPackage);

        Destination destination = destinationRepository.findById(destinationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Destination not found"
                ));

        String displayDestination =
                resolveDisplayDestinationName(updatedPackage, destination);

        existingPackage.setSlug(updatedPackage.getSlug());
        existingPackage.setTitle(updatedPackage.getTitle());

        // Canonical parent destination
        existingPackage.setDestination(destination);

        // Preserve package-specific display destination
        existingPackage.setDestinationName(displayDestination);

        existingPackage.setCountry(updatedPackage.getCountry());
        existingPackage.setRegion(updatedPackage.getRegion());
        existingPackage.setCategory(updatedPackage.getCategory());
        existingPackage.setImage(updatedPackage.getImage());
        existingPackage.setDescription(updatedPackage.getDescription());
        existingPackage.setFeatured(updatedPackage.isFeatured());
        existingPackage.setTag(updatedPackage.getTag());

        updateChildEntities(existingPackage, updatedPackage);

        TravelPackage savedPackage =
                packageRepository.save(existingPackage);

        initializePackageDetails(savedPackage);

        return savedPackage;
    }

    // ============================================
    // DELETE PACKAGE
    // ============================================

    public void deletePackage(Long id) {

        TravelPackage travelPackage = getPackageById(id);

        packageRepository.delete(travelPackage);
    }

    // ============================================
    // VALIDATION
    // ============================================

    private void validatePackage(TravelPackage travelPackage) {

        if (travelPackage == null) {
            throw badRequest("Package details are required");
        }

        travelPackage.setSlug(
                requireText(travelPackage.getSlug(), "Slug", 255));

        travelPackage.setTitle(
                requireText(travelPackage.getTitle(), "Title", 255));

        checkLength(travelPackage.getImage(), "Image", 1000);
        checkLength(travelPackage.getCountry(), "Country", 255);
        checkLength(travelPackage.getRegion(), "Region", 255);
        checkLength(travelPackage.getCategory(), "Category", 255);
        checkLength(travelPackage.getTag(), "Tag", 255);

        checkLength(
                travelPackage.getDestinationName(),
                "Destination name",
                255
        );

        validateDurations(travelPackage.getDurations());
    }

    private void validateDurations(List<PackageDuration> durations) {

        if (durations == null || durations.isEmpty()) {
            throw badRequest(
                    "At least one duration and price is required"
            );
        }

        Set<Integer> seen = new HashSet<>();
        int order = 1;

        for (PackageDuration item : durations) {

            if (item == null) {
                throw badRequest("Invalid duration entry");
            }

            Integer days = item.getDuration();

            if (days == null || days < 1 || days > MAX_DURATION_DAYS) {
                throw badRequest(
                        "Duration must be between 1 and "
                                + MAX_DURATION_DAYS + " days"
                );
            }

            BigDecimal price = item.getPricePerPerson();

            if (price == null || price.compareTo(BigDecimal.ZERO) <= 0) {
                throw badRequest(
                        "Price for " + days
                                + " days must be greater than 0"
                );
            }

            price = price.setScale(2, RoundingMode.HALF_UP);

            if (price.compareTo(MAX_PRICE) > 0) {
                throw badRequest(
                        "Price for " + days + " days is too large"
                );
            }

            item.setPricePerPerson(price);

            if (!seen.add(days)) {
                throw badRequest(
                        "Duplicate duration: " + days + " days"
                );
            }

            if (item.getDisplayOrder() == null) {
                item.setDisplayOrder(order);
            }

            order++;
        }
    }

    private String requireText(
            String value,
            String field,
            int maxLength) {

        if (value == null || value.isBlank()) {
            throw badRequest(field + " is required");
        }

        String trimmed = value.trim();

        checkLength(trimmed, field, maxLength);

        return trimmed;
    }

    private void checkLength(
            String value,
            String field,
            int maxLength) {

        if (value != null && value.length() > maxLength) {
            throw badRequest(
                    field + " must be "
                            + maxLength + " characters or fewer"
            );
        }
    }

    private ResponseStatusException badRequest(String message) {

        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                message
        );
    }

    // ============================================
    // DESTINATION HELPERS
    // ============================================

    private Long getDestinationId(TravelPackage travelPackage) {

        if (travelPackage.getDestination() == null
                || travelPackage.getDestination().getId() == null) {

            throw badRequest("Destination ID is required");
        }

        return travelPackage.getDestination().getId();
    }

    private String resolveDisplayDestinationName(
            TravelPackage travelPackage,
            Destination destination) {

        String displayName = travelPackage.getDestinationName();

        if (displayName == null || displayName.isBlank()) {
            return destination.getName();
        }

        return requireText(
                displayName,
                "Destination name",
                255
        );
    }

    // ============================================
    // CHILD ENTITY HELPERS
    // ============================================

    private void prepareChildEntities(TravelPackage travelPackage) {

        if (travelPackage.getDurations() != null) {
            travelPackage.getDurations().forEach(item -> {
                item.setId(null);
                item.setTravelPackage(travelPackage);
            });
        }

        if (travelPackage.getHighlights() != null) {
            travelPackage.getHighlights().forEach(item -> {
                item.setId(null);
                item.setTravelPackage(travelPackage);
            });
        }

        if (travelPackage.getInclusions() != null) {
            travelPackage.getInclusions().forEach(item -> {
                item.setId(null);
                item.setTravelPackage(travelPackage);
            });
        }

        if (travelPackage.getExclusions() != null) {
            travelPackage.getExclusions().forEach(item -> {
                item.setId(null);
                item.setTravelPackage(travelPackage);
            });
        }
    }

    private void updateChildEntities(
            TravelPackage existingPackage,
            TravelPackage updatedPackage) {

        List<PackageDuration> durations =
                updatedPackage.getDurations() == null
                        ? new ArrayList<>()
                        : new ArrayList<>(updatedPackage.getDurations());

        List<PackageHighlight> highlights =
                updatedPackage.getHighlights() == null
                        ? new ArrayList<>()
                        : new ArrayList<>(updatedPackage.getHighlights());

        List<PackageInclusion> inclusions =
                updatedPackage.getInclusions() == null
                        ? new ArrayList<>()
                        : new ArrayList<>(updatedPackage.getInclusions());

        List<PackageExclusion> exclusions =
                updatedPackage.getExclusions() == null
                        ? new ArrayList<>()
                        : new ArrayList<>(updatedPackage.getExclusions());

        existingPackage.getDurations().clear();

        durations.forEach(item -> {
            item.setId(null);
            item.setTravelPackage(existingPackage);
            existingPackage.getDurations().add(item);
        });

        existingPackage.getHighlights().clear();

        highlights.forEach(item -> {
            item.setId(null);
            item.setTravelPackage(existingPackage);
            existingPackage.getHighlights().add(item);
        });

        existingPackage.getInclusions().clear();

        inclusions.forEach(item -> {
            item.setId(null);
            item.setTravelPackage(existingPackage);
            existingPackage.getInclusions().add(item);
        });

        existingPackage.getExclusions().clear();

        exclusions.forEach(item -> {
            item.setId(null);
            item.setTravelPackage(existingPackage);
            existingPackage.getExclusions().add(item);
        });
    }
}
