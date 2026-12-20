package com.roamly.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class BookingStatusRequest {

    @NotBlank(message = "Booking status is required")
    @Pattern(
        regexp = "(?i)CONFIRMED|REJECTED|CANCELLED",
        message = "Status must be CONFIRMED, REJECTED or CANCELLED"
    )
    private String status;

    @Size(max = 1000, message = "Reason cannot exceed 1000 characters")
    private String reason;

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }
}
