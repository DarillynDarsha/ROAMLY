package com.roamly.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class BookingDetailsResponse {

    private Long id;
    private String bookingReference;

    // CUSTOMER DETAILS
    private String customerName;
    private String customerEmail;
    private String customerPhone;

    // PACKAGE DETAILS
    private Long packageId;
    private String packageTitle;
    private String destination;
    private String country;
    private String packageImage;

    // TRIP DETAILS
    private Integer duration;
    private Integer travellers;
    private LocalDate travelDate;

    // DEPARTURE DETAILS
    private String departureCityId;
    private String departureCityName;
    private String departureCityState;
    private String departureLocation;

    // TRANSPORT DETAILS
    private String transportMode;
    private String transportName;

    // PRICING DETAILS
    private BigDecimal packagePricePerPerson;
    private BigDecimal transportFarePerPerson;
    private BigDecimal totalEstimatedPrice;
    private String currency;

    // BOOKING DETAILS
    private String status;
    private LocalDateTime createdAt;

    // PAYMENT DETAILS
    private String paymentStatus;
    private String paymentMethod;
    private String paymentReference;
    private LocalDateTime paidAt;

    // CANCELLATION DETAILS
    private String cancellationReason;
    private LocalDateTime cancelledAt;

    // REFUND DETAILS
    private String refundStatus;
    private BigDecimal refundAmount;
    private LocalDateTime refundedAt;

    // TRAVELLER DETAILS
    private List<TravellerInfo> travellerDetails;

    public BookingDetailsResponse() {
    }

    public static class TravellerInfo {

        private Long id;
        private String fullName;
        private Integer age;
        private String travellerType;
        private Boolean primaryTraveller;
        private String email;
        private String phone;
        private String idProofType;

        public TravellerInfo() {
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) {
            this.fullName = fullName;
        }

        public Integer getAge() { return age; }
        public void setAge(Integer age) { this.age = age; }

        public String getTravellerType() { return travellerType; }
        public void setTravellerType(String travellerType) {
            this.travellerType = travellerType;
        }

        public Boolean getPrimaryTraveller() {
            return primaryTraveller;
        }
        public void setPrimaryTraveller(Boolean primaryTraveller) {
            this.primaryTraveller = primaryTraveller;
        }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }

        public String getIdProofType() { return idProofType; }
        public void setIdProofType(String idProofType) {
            this.idProofType = idProofType;
        }
    }

    // MAIN GETTERS AND SETTERS

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getBookingReference() { return bookingReference; }
    public void setBookingReference(String bookingReference) {
        this.bookingReference = bookingReference;
    }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) {
        this.customerEmail = customerEmail;
    }

    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) {
        this.customerPhone = customerPhone;
    }

    public Long getPackageId() { return packageId; }
    public void setPackageId(Long packageId) {
        this.packageId = packageId;
    }

    public String getPackageTitle() { return packageTitle; }
    public void setPackageTitle(String packageTitle) {
        this.packageTitle = packageTitle;
    }

    public String getDestination() { return destination; }
    public void setDestination(String destination) {
        this.destination = destination;
    }

    public String getCountry() { return country; }
    public void setCountry(String country) {
        this.country = country;
    }

    public String getPackageImage() { return packageImage; }
    public void setPackageImage(String packageImage) {
        this.packageImage = packageImage;
    }

    public Integer getDuration() { return duration; }
    public void setDuration(Integer duration) {
        this.duration = duration;
    }

    public Integer getTravellers() { return travellers; }
    public void setTravellers(Integer travellers) {
        this.travellers = travellers;
    }

    public LocalDate getTravelDate() { return travelDate; }
    public void setTravelDate(LocalDate travelDate) {
        this.travelDate = travelDate;
    }

    public String getDepartureCityId() { return departureCityId; }
    public void setDepartureCityId(String departureCityId) {
        this.departureCityId = departureCityId;
    }

    public String getDepartureCityName() { return departureCityName; }
    public void setDepartureCityName(String departureCityName) {
        this.departureCityName = departureCityName;
    }

    public String getDepartureCityState() { return departureCityState; }
    public void setDepartureCityState(String departureCityState) {
        this.departureCityState = departureCityState;
    }

    public String getDepartureLocation() { return departureLocation; }
    public void setDepartureLocation(String departureLocation) {
        this.departureLocation = departureLocation;
    }

    public String getTransportMode() { return transportMode; }
    public void setTransportMode(String transportMode) {
        this.transportMode = transportMode;
    }

    public String getTransportName() { return transportName; }
    public void setTransportName(String transportName) {
        this.transportName = transportName;
    }

    public BigDecimal getPackagePricePerPerson() {
        return packagePricePerPerson;
    }
    public void setPackagePricePerPerson(BigDecimal value) {
        this.packagePricePerPerson = value;
    }

    public BigDecimal getTransportFarePerPerson() {
        return transportFarePerPerson;
    }
    public void setTransportFarePerPerson(BigDecimal value) {
        this.transportFarePerPerson = value;
    }

    public BigDecimal getTotalEstimatedPrice() {
        return totalEstimatedPrice;
    }
    public void setTotalEstimatedPrice(BigDecimal value) {
        this.totalEstimatedPrice = value;
    }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getStatus() { return status; }
    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    // PAYMENT GETTERS AND SETTERS

    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getPaymentReference() { return paymentReference; }
    public void setPaymentReference(String paymentReference) {
        this.paymentReference = paymentReference;
    }

    public LocalDateTime getPaidAt() { return paidAt; }
    public void setPaidAt(LocalDateTime paidAt) {
        this.paidAt = paidAt;
    }

    // CANCELLATION GETTERS AND SETTERS

    public String getCancellationReason() {
        return cancellationReason;
    }
    public void setCancellationReason(String cancellationReason) {
        this.cancellationReason = cancellationReason;
    }

    public LocalDateTime getCancelledAt() {
        return cancelledAt;
    }
    public void setCancelledAt(LocalDateTime cancelledAt) {
        this.cancelledAt = cancelledAt;
    }

    // REFUND GETTERS AND SETTERS

    public String getRefundStatus() { return refundStatus; }
    public void setRefundStatus(String refundStatus) {
        this.refundStatus = refundStatus;
    }

    public BigDecimal getRefundAmount() { return refundAmount; }
    public void setRefundAmount(BigDecimal refundAmount) {
        this.refundAmount = refundAmount;
    }

    public LocalDateTime getRefundedAt() { return refundedAt; }
    public void setRefundedAt(LocalDateTime refundedAt) {
        this.refundedAt = refundedAt;
    }

    public List<TravellerInfo> getTravellerDetails() {
        return travellerDetails;
    }
    public void setTravellerDetails(List<TravellerInfo> travellerDetails) {
        this.travellerDetails = travellerDetails;
    }
}
