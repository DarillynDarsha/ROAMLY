package com.roamly.backend.dto;

import java.math.BigDecimal;

public class AdminDashboardStatsResponse {

    private long totalBookings;
    private long pendingBookings;
    private long confirmedBookings;
    private long rejectedBookings;
    private long cancelledBookings;

    private Long totalTravellers;
    private BigDecimal totalBookingValue;

    public long getTotalBookings() {
        return totalBookings;
    }

    public void setTotalBookings(long totalBookings) {
        this.totalBookings = totalBookings;
    }

    public long getPendingBookings() {
        return pendingBookings;
    }

    public void setPendingBookings(long pendingBookings) {
        this.pendingBookings = pendingBookings;
    }

    public long getConfirmedBookings() {
        return confirmedBookings;
    }

    public void setConfirmedBookings(long confirmedBookings) {
        this.confirmedBookings = confirmedBookings;
    }

    public long getRejectedBookings() {
        return rejectedBookings;
    }

    public void setRejectedBookings(long rejectedBookings) {
        this.rejectedBookings = rejectedBookings;
    }

    public long getCancelledBookings() {
        return cancelledBookings;
    }

    public void setCancelledBookings(long cancelledBookings) {
        this.cancelledBookings = cancelledBookings;
    }

    public Long getTotalTravellers() {
        return totalTravellers;
    }

    public void setTotalTravellers(Long totalTravellers) {
        this.totalTravellers = totalTravellers;
    }

    public BigDecimal getTotalBookingValue() {
        return totalBookingValue;
    }

    public void setTotalBookingValue(BigDecimal totalBookingValue) {
        this.totalBookingValue = totalBookingValue;
    }
}
