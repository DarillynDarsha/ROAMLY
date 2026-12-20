package com.roamly.backend.repository;

import com.roamly.backend.entity.PackageInclusion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PackageInclusionRepository
        extends JpaRepository<PackageInclusion, Long> {

    List<PackageInclusion> findByTravelPackage_Id(Long packageId);
}
