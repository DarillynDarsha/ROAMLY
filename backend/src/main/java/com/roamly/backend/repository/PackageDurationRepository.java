package com.roamly.backend.repository;

import com.roamly.backend.entity.PackageDuration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PackageDurationRepository
        extends JpaRepository<PackageDuration, Long> {

    List<PackageDuration> findByTravelPackage_Id(Long packageId);
}
