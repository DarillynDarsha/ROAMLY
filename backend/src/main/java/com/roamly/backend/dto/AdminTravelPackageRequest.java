package com.roamly.backend.dto;

import java.math.BigDecimal;
import java.util.List;

public class AdminTravelPackageRequest {

    private String slug;
    private String title;
    private Long destinationId;
    private String destinationName;
    private String country;
    private String region;
    private String category;
    private String image;
    private String description;
    private boolean featured;
    private String tag;

    private List<DurationRequest> durations;
    private List<HighlightRequest> highlights;
    private List<InclusionRequest> inclusions;
    private List<ExclusionRequest> exclusions;

    public static class DurationRequest {
        private Integer duration;
        private BigDecimal pricePerPerson;
        private Integer displayOrder;

        public Integer getDuration() { return duration; }
        public void setDuration(Integer duration) { this.duration = duration; }

        public BigDecimal getPricePerPerson() { return pricePerPerson; }
        public void setPricePerPerson(BigDecimal pricePerPerson) {
            this.pricePerPerson = pricePerPerson;
        }

        public Integer getDisplayOrder() { return displayOrder; }
        public void setDisplayOrder(Integer displayOrder) {
            this.displayOrder = displayOrder;
        }
    }

    public static class HighlightRequest {
        private String highlight;
        private Integer displayOrder;

        public String getHighlight() { return highlight; }
        public void setHighlight(String highlight) { this.highlight = highlight; }

        public Integer getDisplayOrder() { return displayOrder; }
        public void setDisplayOrder(Integer displayOrder) {
            this.displayOrder = displayOrder;
        }
    }

    public static class InclusionRequest {
        private String inclusion;
        private Integer displayOrder;

        public String getInclusion() { return inclusion; }
        public void setInclusion(String inclusion) { this.inclusion = inclusion; }

        public Integer getDisplayOrder() { return displayOrder; }
        public void setDisplayOrder(Integer displayOrder) {
            this.displayOrder = displayOrder;
        }
    }

    public static class ExclusionRequest {
        private String exclusion;
        private Integer displayOrder;

        public String getExclusion() { return exclusion; }
        public void setExclusion(String exclusion) { this.exclusion = exclusion; }

        public Integer getDisplayOrder() { return displayOrder; }
        public void setDisplayOrder(Integer displayOrder) {
            this.displayOrder = displayOrder;
        }
    }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public Long getDestinationId() { return destinationId; }
    public void setDestinationId(Long destinationId) {
        this.destinationId = destinationId;
    }

    public String getDestinationName() { return destinationName; }
    public void setDestinationName(String destinationName) {
        this.destinationName = destinationName;
    }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }

    public String getDescription() { return description; }
    public void setDescription(String description) {
        this.description = description;
    }

    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }

    public String getTag() { return tag; }
    public void setTag(String tag) { this.tag = tag; }

    public List<DurationRequest> getDurations() { return durations; }
    public void setDurations(List<DurationRequest> durations) {
        this.durations = durations;
    }

    public List<HighlightRequest> getHighlights() { return highlights; }
    public void setHighlights(List<HighlightRequest> highlights) {
        this.highlights = highlights;
    }

    public List<InclusionRequest> getInclusions() { return inclusions; }
    public void setInclusions(List<InclusionRequest> inclusions) {
        this.inclusions = inclusions;
    }

    public List<ExclusionRequest> getExclusions() { return exclusions; }
    public void setExclusions(List<ExclusionRequest> exclusions) {
        this.exclusions = exclusions;
    }
}
