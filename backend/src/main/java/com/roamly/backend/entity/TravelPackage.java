package com.roamly.backend.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "travel_packages")
public class TravelPackage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(nullable = false)
    private String title;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "destination_id", nullable = false)
    @JsonIgnore
    private Destination destination;

    @Column(name = "destination_name")
    private String destinationName;

    private String country;

    private String region;

    private String category;

    @Column(length = 1000)
    private String image;

    @Column(columnDefinition = "TEXT")
    private String description;

    // Duration and price combinations
    @OneToMany(
        mappedBy = "travelPackage",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    @OrderBy("displayOrder ASC")
    private List<PackageDuration> durations = new ArrayList<>();

    // Package highlights
    @OneToMany(
        mappedBy = "travelPackage",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    @OrderBy("displayOrder ASC")
    private List<PackageHighlight> highlights = new ArrayList<>();

    // Package inclusions
    @OneToMany(
        mappedBy = "travelPackage",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    @OrderBy("displayOrder ASC")
    private List<PackageInclusion> inclusions = new ArrayList<>();

    // Package exclusions
    @OneToMany(
        mappedBy = "travelPackage",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    @OrderBy("displayOrder ASC")
    private List<PackageExclusion> exclusions = new ArrayList<>();

    @Column(nullable = false)
    private boolean featured = false;

    private String tag;

    public TravelPackage() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getSlug() {
        return slug;
    }

    public void setSlug(String slug) {
        this.slug = slug;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public Destination getDestination() {
        return destination;
    }

    public void setDestination(Destination destination) {
        this.destination = destination;
    }

    public String getDestinationName() {
        return destinationName;
    }

    public void setDestinationName(String destinationName) {
        this.destinationName = destinationName;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public String getRegion() {
        return region;
    }

    public void setRegion(String region) {
        this.region = region;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public List<PackageDuration> getDurations() {
        return durations;
    }

    public void setDurations(List<PackageDuration> durations) {
        this.durations = durations;
    }

    public List<PackageHighlight> getHighlights() {
        return highlights;
    }

    public void setHighlights(List<PackageHighlight> highlights) {
        this.highlights = highlights;
    }

    public List<PackageInclusion> getInclusions() {
        return inclusions;
    }

    public void setInclusions(List<PackageInclusion> inclusions) {
        this.inclusions = inclusions;
    }

    public List<PackageExclusion> getExclusions() {
        return exclusions;
    }

    public void setExclusions(List<PackageExclusion> exclusions) {
        this.exclusions = exclusions;
    }

    public boolean isFeatured() {
        return featured;
    }

    public void setFeatured(boolean featured) {
        this.featured = featured;
    }

    public String getTag() {
        return tag;
    }

    public void setTag(String tag) {
        this.tag = tag;
    }
}
