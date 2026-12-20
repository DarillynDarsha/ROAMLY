package com.roamly.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public class DemoPaymentRequest {

    @NotNull(message = "Booking details are required")
    @Valid
    private BookingRequest bookingRequest;

    @NotBlank(message = "Payment method is required")
    @Pattern(
        regexp = "DEMO_UPI|DEMO_CARD|DEMO_NET_BANKING",
        message = "Invalid demo payment method"
    )
    private String paymentMethod;

    @NotBlank(message = "Payment outcome is required")
    @Pattern(
        regexp = "SUCCESS|FAILURE",
        message = "Invalid payment outcome"
    )
    private String paymentOutcome;

    public BookingRequest getBookingRequest() {
        return bookingRequest;
    }

    public void setBookingRequest(BookingRequest bookingRequest) {
        this.bookingRequest = bookingRequest;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getPaymentOutcome() {
        return paymentOutcome;
    }

    public void setPaymentOutcome(String paymentOutcome) {
        this.paymentOutcome = paymentOutcome;
    }
}
