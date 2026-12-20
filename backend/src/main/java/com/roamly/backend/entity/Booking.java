package com.roamly.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "bookings")
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String bookingReference;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private Long packageId;

    @Column(nullable = false)
    private String packageTitle;

    private String destination;
    private String country;
    private String packageImage;

    private Integer duration;
    private Integer travellers;

    @Column(nullable = false)
    private LocalDate travelDate;

    private String departureCityId;
    private String departureCityName;
    private String departureCityState;
    private String departureLocation;

    private String transportMode;
    private String transportName;

    @Column(precision = 12, scale = 2)
    private BigDecimal packagePricePerPerson;

    @Column(precision = 12, scale = 2)
    private BigDecimal transportFarePerPerson;

    @Column(precision = 12, scale = 2)
    private BigDecimal totalEstimatedPrice;

    private String currency = "INR";

    @Column(nullable = false)
    private String status = "PENDING";

    // DEMO PAYMENT DETAILS

    @Column
    private String paymentStatus = "NOT_PAID";

    private String paymentMethod;

    @Column(unique = true)
    private String paymentReference;

    private LocalDateTime paidAt;

    // CANCELLATION DETAILS

    @Column(length = 1000)
    private String cancellationReason;

    private LocalDateTime cancelledAt;

    // DEMO REFUND TRACKING

    private String refundStatus = "NOT_APPLICABLE";

    @Column(precision = 12, scale = 2)
    private BigDecimal refundAmount;

    private LocalDateTime refundedAt;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public Booking() {
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getBookingReference() { return bookingReference; }
    public void setBookingReference(String bookingReference) {
        this.bookingReference = bookingReference;
    }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Long getPackageId() { return packageId; }
    public void setPackageId(Long packageId) { this.packageId = packageId; }

    public String getPackageTitle() { return packageTitle; }
    public void setPackageTitle(String packageTitle) {
        this.packageTitle = packageTitle;
    }

    public String getDestination() { return destination; }
    public void setDestination(String destination) {
        this.destination = destination;
    }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public String getPackageImage() { return packageImage; }
    public void setPackageImage(String packageImage) {
        this.packageImage = packageImage;
    }

    public Integer getDuration() { return duration; }
    public void setDuration(Integer duration) { this.duration = duration; }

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

    // PAYMENT GETTERS AND SETTERS

    public String getPaymentStatus() {
        return paymentStatus;
    }
    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }
    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getPaymentReference() {
        return paymentReference;
    }
    public void setPaymentReference(String paymentReference) {
        this.paymentReference = paymentReference;
    }

    public LocalDateTime getPaidAt() {
        return paidAt;
    }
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

    public String getRefundStatus() {
        return refundStatus;
    }
    public void setRefundStatus(String refundStatus) {
        this.refundStatus = refundStatus;
    }

    public BigDecimal getRefundAmount() {
        return refundAmount;
    }
    public void setRefundAmount(BigDecimal refundAmount) {
        this.refundAmount = refundAmount;
    }

    public LocalDateTime getRefundedAt() {
        return refundedAt;
    }
    public void setRefundedAt(LocalDateTime refundedAt) {
        this.refundedAt = refundedAt;
    }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
