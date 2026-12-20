package com.roamly.backend.service;

import com.roamly.backend.entity.Destination;
import com.roamly.backend.entity.DestinationPlace;
import com.roamly.backend.repository.DestinationPlaceRepository;
import com.roamly.backend.repository.DestinationRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class DestinationPlaceService {

    private final DestinationPlaceRepository placeRepository;
    private final DestinationRepository destinationRepository;

    public DestinationPlaceService(
            DestinationPlaceRepository placeRepository,
            DestinationRepository destinationRepository) {

        this.placeRepository = placeRepository;
        this.destinationRepository = destinationRepository;
    }

    // Get all places for a destination
    @Transactional(readOnly = true)
    public List<DestinationPlace> getPlacesByDestination(Long destinationId) {

        if (!destinationRepository.existsById(destinationId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Destination not found"
            );
        }

        return placeRepository.findByDestination_Id(destinationId);
    }

    // Add a place to a destination
    public DestinationPlace addPlace(
            Long destinationId,
            DestinationPlace place) {

        Destination destination = destinationRepository.findById(destinationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Destination not found"
                ));

        place.setId(null);
        place.setDestination(destination);

        return placeRepository.save(place);
    }

    // Update a destination place
    public DestinationPlace updatePlace(
            Long placeId,
            DestinationPlace updatedPlace) {

        DestinationPlace existingPlace = placeRepository.findById(placeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Destination place not found"
                ));

        existingPlace.setName(updatedPlace.getName());
        existingPlace.setImage(updatedPlace.getImage());
        existingPlace.setDescription(updatedPlace.getDescription());

        return placeRepository.save(existingPlace);
    }

    // Delete a destination place
    public void deletePlace(Long placeId) {

        DestinationPlace place = placeRepository.findById(placeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Destination place not found"
                ));

        placeRepository.delete(place);
    }
}
