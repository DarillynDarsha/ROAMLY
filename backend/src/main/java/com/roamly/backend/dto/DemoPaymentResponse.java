package com.roamly.backend.dto;

public class DemoPaymentResponse {

    private boolean successful;
    private String message;
    private String paymentStatus;
    private String paymentMethod;
    private String paymentReference;
    private String bookingReference;

    public DemoPaymentResponse() {
    }

    public DemoPaymentResponse(
            boolean successful,
            String message,
            String paymentStatus,
            String paymentMethod,
            String paymentReference,
            String bookingReference
    ) {
        this.successful = successful;
        this.message = message;
        this.paymentStatus = paymentStatus;
        this.paymentMethod = paymentMethod;
        this.paymentReference = paymentReference;
        this.bookingReference = bookingReference;
    }

    public boolean isSuccessful() {
        return successful;
    }

    public void setSuccessful(boolean successful) {
        this.successful = successful;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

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

    public String getBookingReference() {
        return bookingReference;
    }

    public void setBookingReference(String bookingReference) {
        this.bookingReference = bookingReference;
    }
}
