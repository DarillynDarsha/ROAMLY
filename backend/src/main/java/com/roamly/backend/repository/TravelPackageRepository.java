package com.roamly.backend.repository;

import com.roamly.backend.entity.TravelPackage;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TravelPackageRepository extends JpaRepository<TravelPackage, Long> {

    @Override
    @EntityGraph(attributePaths = {"destination"})
    List<TravelPackage> findAll();

    @Override
    @EntityGraph(attributePaths = {"destination"})
    Optional<TravelPackage> findById(Long id);

    @EntityGraph(attributePaths = {"destination"})
    Optional<TravelPackage> findBySlug(String slug);

    boolean existsBySlug(String slug);

    @EntityGraph(attributePaths = {"destination"})
    List<TravelPackage> findByDestination_Id(Long destinationId);

    @EntityGraph(attributePaths = {"destination"})
    List<TravelPackage> findByFeaturedTrue();
}
