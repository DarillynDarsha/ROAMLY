package com.roamly.backend.controller;

import com.roamly.backend.dto.BookingDetailsResponse;
import com.roamly.backend.dto.BookingResponse;
import com.roamly.backend.dto.DemoPaymentRequest;
import com.roamly.backend.dto.DemoPaymentResponse;
import com.roamly.backend.service.BookingService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // DEMO PAYMENT AND BOOKING CREATION
    @PostMapping("/demo-payment")
    public ResponseEntity<DemoPaymentResponse> processDemoPayment(
            @Valid @RequestBody DemoPaymentRequest request,
            Authentication authentication
    ) {
        DemoPaymentResponse response = bookingService.processDemoPayment(
                request,
                authentication.getName()
        );

        return ResponseEntity.ok(response);
    }

    // GET CUSTOMER BOOKINGS
    @GetMapping("/my-bookings")
    public ResponseEntity<List<BookingResponse>> getMyBookings(
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                bookingService.getMyBookings(authentication.getName())
        );
    }

    // GET BOOKING DETAILS
    @GetMapping("/{bookingReference}")
    public ResponseEntity<BookingDetailsResponse> getBookingDetails(
            @PathVariable String bookingReference,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                bookingService.getBookingDetails(
                        bookingReference,
                        authentication.getName()
                )
        );
    }
}
