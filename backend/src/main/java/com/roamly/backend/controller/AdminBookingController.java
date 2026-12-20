package com.roamly.backend.controller;

import com.roamly.backend.dto.AdminDashboardStatsResponse;
import com.roamly.backend.dto.BookingDetailsResponse;
import com.roamly.backend.dto.BookingResponse;
import com.roamly.backend.dto.BookingStatusRequest;
import com.roamly.backend.service.BookingService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminBookingController {

    private final BookingService bookingService;

    public AdminBookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // ============================================
    // ADMIN - DASHBOARD STATISTICS
    // ============================================

    @GetMapping("/dashboard/stats")
    public ResponseEntity<AdminDashboardStatsResponse> getDashboardStats() {

        AdminDashboardStatsResponse response =
                bookingService.getDashboardStats();

        return ResponseEntity.ok(response);
    }

    // ============================================
    // ADMIN - GET ALL BOOKINGS
    // ============================================

    @GetMapping("/bookings")
    public ResponseEntity<List<BookingDetailsResponse>> getAllBookings() {

        List<BookingDetailsResponse> bookings =
                bookingService.getAllBookings();

        return ResponseEntity.ok(bookings);
    }

    // ============================================
    // ADMIN - FILTER BOOKINGS BY STATUS
    // ============================================

    @GetMapping("/bookings/status/{status}")
    public ResponseEntity<List<BookingDetailsResponse>> getBookingsByStatus(
            @PathVariable String status) {

        List<BookingDetailsResponse> bookings =
                bookingService.getBookingsByStatus(status);

        return ResponseEntity.ok(bookings);
    }

    // ============================================
    // ADMIN - UPDATE BOOKING STATUS
    // ============================================

    @PatchMapping("/bookings/{bookingReference}/status")
    public ResponseEntity<BookingResponse> updateBookingStatus(
            @PathVariable String bookingReference,
            @Valid @RequestBody BookingStatusRequest request) {

        BookingResponse response =
                bookingService.updateBookingStatus(
                        bookingReference,
                        request.getStatus(),
                        request.getReason());

        return ResponseEntity.ok(response);
    }
}
