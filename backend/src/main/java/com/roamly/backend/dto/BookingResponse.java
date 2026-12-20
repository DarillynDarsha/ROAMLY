package com.roamly.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class BookingResponse {

    private Long id;
    private String bookingReference;
    private String packageTitle;
    private String destination;
    private LocalDate travelDate;
    private Integer travellers;
    private BigDecimal totalEstimatedPrice;
    private String currency;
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

    public BookingResponse() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getBookingReference() { return bookingReference; }
    public void setBookingReference(String bookingReference) {
        this.bookingReference = bookingReference;
    }

    public String getPackageTitle() { return packageTitle; }
    public void setPackageTitle(String packageTitle) {
        this.packageTitle = packageTitle;
    }

    public String getDestination() { return destination; }
    public void setDestination(String destination) {
        this.destination = destination;
    }

    public LocalDate getTravelDate() { return travelDate; }
    public void setTravelDate(LocalDate travelDate) {
        this.travelDate = travelDate;
    }

    public Integer getTravellers() { return travellers; }
    public void setTravellers(Integer travellers) {
        this.travellers = travellers;
    }

    public BigDecimal getTotalEstimatedPrice() {
        return totalEstimatedPrice;
    }
    public void setTotalEstimatedPrice(BigDecimal totalEstimatedPrice) {
        this.totalEstimatedPrice = totalEstimatedPrice;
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
}
