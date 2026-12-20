package com.roamly.backend.repository;

import com.roamly.backend.entity.DestinationPlace;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DestinationPlaceRepository
        extends JpaRepository<DestinationPlace, Long> {

    List<DestinationPlace> findByDestination_Id(Long destinationId);
}
