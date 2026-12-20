package com.roamly.backend.service;

import com.roamly.backend.dto.DestinationPlaceResponse;
import com.roamly.backend.dto.DestinationResponse;
import com.roamly.backend.entity.Destination;
import com.roamly.backend.entity.DestinationPlace;
import com.roamly.backend.repository.DestinationRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class DestinationService {

    private final DestinationRepository destinationRepository;

    public DestinationService(DestinationRepository destinationRepository) {
        this.destinationRepository = destinationRepository;
    }

    // GET ALL DESTINATIONS
    @Transactional(readOnly = true)
    public List<Destination> getAllDestinations() {
        return destinationRepository.findAll();
    }

    // GET DESTINATION BY ID
    @Transactional(readOnly = true)
    public Destination getDestinationById(Long id) {
        return destinationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Destination not found with ID: " + id
                ));
    }

    // GET ALL DESTINATIONS AS DTO
    @Transactional(readOnly = true)
    public List<DestinationResponse> getAllDestinationResponses() {

        return destinationRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // GET DESTINATION AS DTO
    @Transactional(readOnly = true)
    public DestinationResponse getDestinationResponseById(Long id) {

        Destination destination = getDestinationById(id);

        return toResponse(destination);
    }

    // CONVERT DESTINATION TO RESPONSE
    private DestinationResponse toResponse(Destination destination) {

        List<String> highlights =
                destination.getHighlights() == null
                        ? List.of()
                        : List.copyOf(destination.getHighlights());

        List<DestinationPlaceResponse> places =
                destination.getPlaces() == null
                        ? List.of()
                        : destination.getPlaces()
                                .stream()
                                .map(this::toPlaceResponse)
                                .toList();

        return new DestinationResponse(
                destination.getId(),
                destination.getName(),
                destination.getCountry(),
                destination.getRegion(),
                destination.getCategory(),
                destination.getImage(),
                destination.getPrice(),
                destination.getDuration(),
                destination.getDescription(),
                highlights,
                places,
                destination.isFeatured()
        );
    }

    // CONVERT DESTINATION PLACE TO RESPONSE
    private DestinationPlaceResponse toPlaceResponse(
            DestinationPlace place) {

        return new DestinationPlaceResponse(
                place.getId(),
                place.getName(),
                place.getImage(),
                place.getDescription(),
                place.getDisplayOrder()
        );
    }

    // CREATE DESTINATION
    public Destination createDestination(Destination destination) {

        if (destinationRepository.existsByNameIgnoreCase(
                destination.getName())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Destination already exists"
            );
        }

        destination.setId(null);

        if (destination.getHighlights() == null) {
            destination.setHighlights(new java.util.ArrayList<>());
        }

        if (destination.getPlaces() == null) {
            destination.setPlaces(new java.util.ArrayList<>());
        }

        for (DestinationPlace place : destination.getPlaces()) {
            place.setId(null);
            place.setDestination(destination);
        }

        return destinationRepository.save(destination);
    }

    // UPDATE DESTINATION
    public Destination updateDestination(
            Long id,
            Destination updatedDestination) {

        Destination existingDestination = getDestinationById(id);

        destinationRepository.findByNameIgnoreCase(
                updatedDestination.getName()
        )
        .filter(destination -> !destination.getId().equals(id))
        .ifPresent(destination -> {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Another destination already uses this name"
            );
        });

        existingDestination.setName(updatedDestination.getName());
        existingDestination.setCountry(updatedDestination.getCountry());
        existingDestination.setRegion(updatedDestination.getRegion());
        existingDestination.setCategory(updatedDestination.getCategory());
        existingDestination.setImage(updatedDestination.getImage());
        existingDestination.setPrice(updatedDestination.getPrice());
        existingDestination.setDuration(updatedDestination.getDuration());
        existingDestination.setDescription(updatedDestination.getDescription());
        existingDestination.setFeatured(updatedDestination.isFeatured());

        existingDestination.setHighlights(
                updatedDestination.getHighlights() == null
                        ? new java.util.ArrayList<>()
                        : new java.util.ArrayList<>(
                                updatedDestination.getHighlights()
                        )
        );

        // Replace destination places
        existingDestination.getPlaces().clear();

        if (updatedDestination.getPlaces() != null) {

            for (DestinationPlace place : updatedDestination.getPlaces()) {

                place.setId(null);
                place.setDestination(existingDestination);

                existingDestination.getPlaces().add(place);
            }
        }

        return destinationRepository.save(existingDestination);
    }

    // DELETE DESTINATION
    public void deleteDestination(Long id) {

        Destination destination = getDestinationById(id);

        destinationRepository.delete(destination);
    }
}
