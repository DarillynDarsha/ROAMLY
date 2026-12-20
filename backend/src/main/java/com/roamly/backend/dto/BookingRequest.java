package com.roamly.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class BookingRequest {

    @NotNull
    @Valid
    @JsonProperty("package")
    private PackageInfo packageInfo;

    @NotNull
    @Min(1)
    @Max(30)
    private Integer duration;

    @NotNull
    @Min(1)
    @Max(10)
    private Integer travellers;

    @NotNull
    @FutureOrPresent
    private LocalDate travelDate;

    @NotNull
    @Valid
    private DepartureCity departureCity;

    @NotBlank
    @Size(max = 255, message = "Departure location is too long")
    private String departureLocation;

    @NotNull
    @Valid
    private Transport transport;

    @NotNull
    @Valid
    private Pricing pricing;

    @NotNull
    @Valid
    private TravellerDetails travellerDetails;

    public BookingRequest() {
    }

    public PackageInfo getPackageInfo() {
        return packageInfo;
    }

    public void setPackageInfo(PackageInfo packageInfo) {
        this.packageInfo = packageInfo;
    }

    public Integer getDuration() {
        return duration;
    }

    public void setDuration(Integer duration) {
        this.duration = duration;
    }

    public Integer getTravellers() {
        return travellers;
    }

    public void setTravellers(Integer travellers) {
        this.travellers = travellers;
    }

    public LocalDate getTravelDate() {
        return travelDate;
    }

    public void setTravelDate(LocalDate travelDate) {
        this.travelDate = travelDate;
    }

    public DepartureCity getDepartureCity() {
        return departureCity;
    }

    public void setDepartureCity(DepartureCity departureCity) {
        this.departureCity = departureCity;
    }

    public String getDepartureLocation() {
        return departureLocation;
    }

    public void setDepartureLocation(String departureLocation) {
        this.departureLocation = departureLocation;
    }

    public Transport getTransport() {
        return transport;
    }

    public void setTransport(Transport transport) {
        this.transport = transport;
    }

    public Pricing getPricing() {
        return pricing;
    }

    public void setPricing(Pricing pricing) {
        this.pricing = pricing;
    }

    public TravellerDetails getTravellerDetails() {
        return travellerDetails;
    }

    public void setTravellerDetails(TravellerDetails travellerDetails) {
        this.travellerDetails = travellerDetails;
    }

    // PACKAGE INFORMATION

    public static class PackageInfo {

        @NotNull
        private Long id;

        @NotBlank
        @Size(max = 255, message = "Package slug is too long")
        private String slug;

        @NotBlank
        @Size(max = 255, message = "Package title is too long")
        private String title;

        @NotBlank
        @Size(max = 100, message = "Destination name is too long")
        private String destination;

        @NotBlank
        @Size(max = 100, message = "Country name is too long")
        private String country;

        @Size(max = 100, message = "Region name is too long")
        private String region;

        @Size(max = 255, message = "Package image URL is too long")
        private String image;

        public PackageInfo() {
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }

        public String getSlug() { return slug; }
        public void setSlug(String slug) { this.slug = slug; }

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }

        public String getDestination() { return destination; }
        public void setDestination(String destination) { this.destination = destination; }

        public String getCountry() { return country; }
        public void setCountry(String country) { this.country = country; }

        public String getRegion() { return region; }
        public void setRegion(String region) { this.region = region; }

        public String getImage() { return image; }
        public void setImage(String image) { this.image = image; }
    }

    // DEPARTURE CITY

    public static class DepartureCity {

        @NotBlank
        @Size(max = 50, message = "Departure city id is too long")
        private String id;

        @NotBlank
        @Size(max = 100, message = "Departure city name is too long")
        private String name;

        @Size(max = 100, message = "Departure city state is too long")
        private String state;

        public DepartureCity() {
        }

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getState() { return state; }
        public void setState(String state) { this.state = state; }
    }

    // TRANSPORT INFORMATION

    public static class Transport {

        @NotBlank
        @Size(max = 50, message = "Transport mode is too long")
        private String mode;

        @NotBlank
        @Size(max = 100, message = "Transport name is too long")
        private String name;

        @NotNull
        @DecimalMin("0.0")
        @Digits(integer = 10, fraction = 2, message = "Invalid transport fare")
        private BigDecimal farePerPerson;

        @Size(max = 10)
        private String currency;

        public Transport() {
        }

        public String getMode() { return mode; }
        public void setMode(String mode) { this.mode = mode; }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public BigDecimal getFarePerPerson() { return farePerPerson; }
        public void setFarePerPerson(BigDecimal farePerPerson) { this.farePerPerson = farePerPerson; }

        public String getCurrency() { return currency; }
        public void setCurrency(String currency) { this.currency = currency; }
    }

    // PRICING INFORMATION

    public static class Pricing {

        // A package must cost something, transport fare may be 0
        @NotNull
        @DecimalMin(value = "0.0", inclusive = false,
                message = "Package price must be greater than 0")
        @Digits(integer = 10, fraction = 2, message = "Invalid package price")
        private BigDecimal packagePricePerPerson;

        @NotNull
        @DecimalMin("0.0")
        @Digits(integer = 10, fraction = 2, message = "Invalid transport fare")
        private BigDecimal transportFarePerPerson;

        @NotNull
        @DecimalMin(value = "0.0", inclusive = false,
                message = "Total price must be greater than 0")
        @Digits(integer = 12, fraction = 2, message = "Invalid total price")
        private BigDecimal totalEstimatedPrice;

        private Integer travellers;

        @Size(max = 10)
        private String currency;

        public Pricing() {
        }

        public BigDecimal getPackagePricePerPerson() { return packagePricePerPerson; }
        public void setPackagePricePerPerson(BigDecimal packagePricePerPerson) { this.packagePricePerPerson = packagePricePerPerson; }

        public BigDecimal getTransportFarePerPerson() { return transportFarePerPerson; }
        public void setTransportFarePerPerson(BigDecimal transportFarePerPerson) { this.transportFarePerPerson = transportFarePerPerson; }

        public BigDecimal getTotalEstimatedPrice() { return totalEstimatedPrice; }
        public void setTotalEstimatedPrice(BigDecimal totalEstimatedPrice) { this.totalEstimatedPrice = totalEstimatedPrice; }

        public Integer getTravellers() { return travellers; }
        public void setTravellers(Integer travellers) { this.travellers = travellers; }

        public String getCurrency() { return currency; }
        public void setCurrency(String currency) { this.currency = currency; }
    }

    // TRAVELLER INFORMATION

    public static class TravellerDetails {

        @NotNull
        @Valid
        private PrimaryTraveller primaryTraveller;

        // Primary traveller + 9 more = the 10 traveller maximum
        @Valid
        @Size(max = 9, message = "You can add up to 9 additional travellers")
        private List<AdditionalTraveller> additionalTravellers;

        public TravellerDetails() {
        }

        public PrimaryTraveller getPrimaryTraveller() { return primaryTraveller; }
        public void setPrimaryTraveller(PrimaryTraveller primaryTraveller) { this.primaryTraveller = primaryTraveller; }

        public List<AdditionalTraveller> getAdditionalTravellers() { return additionalTravellers; }
        public void setAdditionalTravellers(List<AdditionalTraveller> additionalTravellers) { this.additionalTravellers = additionalTravellers; }
    }

    public static class PrimaryTraveller {

        @NotBlank
        @Size(max = 50, message = "First name must be 50 characters or fewer")
        private String firstName;

        @NotBlank
        @Size(max = 50, message = "Last name must be 50 characters or fewer")
        private String lastName;

        @NotBlank
        @Email
        @Size(max = 100, message = "Email must be 100 characters or fewer")
        private String email;

        @NotBlank
        @Pattern(
                regexp = "^\\+?[0-9 \\-]{10,15}$",
                message = "Enter a valid phone number"
        )
        private String phone;

        @NotNull
        @Min(1)
        @Max(120)
        private Integer age;

        @NotBlank
        @Size(max = 50, message = "ID proof type is too long")
        private String idProofType;

        @Size(max = 50)
        private String category;

        public PrimaryTraveller() {
        }

        public String getFirstName() { return firstName; }
        public void setFirstName(String firstName) { this.firstName = firstName; }

        public String getLastName() { return lastName; }
        public void setLastName(String lastName) { this.lastName = lastName; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }

        public Integer getAge() { return age; }
        public void setAge(Integer age) { this.age = age; }

        public String getIdProofType() { return idProofType; }
        public void setIdProofType(String idProofType) { this.idProofType = idProofType; }

        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
    }

    public static class AdditionalTraveller {

        @NotBlank
        @Size(max = 50, message = "First name must be 50 characters or fewer")
        private String firstName;

        @NotBlank
        @Size(max = 50, message = "Last name must be 50 characters or fewer")
        private String lastName;

        @NotNull
        @Min(1)
        @Max(120)
        private Integer age;

        @NotBlank
        @Size(max = 50, message = "ID proof type is too long")
        private String idProofType;

        @Size(max = 50)
        private String category;

        public AdditionalTraveller() {
        }

        public String getFirstName() { return firstName; }
        public void setFirstName(String firstName) { this.firstName = firstName; }

        public String getLastName() { return lastName; }
        public void setLastName(String lastName) { this.lastName = lastName; }

        public Integer getAge() { return age; }
        public void setAge(Integer age) { this.age = age; }

        public String getIdProofType() { return idProofType; }
        public void setIdProofType(String idProofType) { this.idProofType = idProofType; }

        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
    }
}
