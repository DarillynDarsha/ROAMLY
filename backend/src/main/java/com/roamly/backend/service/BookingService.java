package com.roamly.backend.service;

import com.roamly.backend.dto.AdminDashboardStatsResponse;
import com.roamly.backend.dto.BookingDetailsResponse;
import com.roamly.backend.dto.BookingRequest;
import com.roamly.backend.dto.BookingResponse;
import com.roamly.backend.dto.DemoPaymentRequest;
import com.roamly.backend.dto.DemoPaymentResponse;

import com.roamly.backend.entity.Booking;
import com.roamly.backend.entity.BookingTraveller;
import com.roamly.backend.entity.PackageDuration;
import com.roamly.backend.entity.TravelPackage;
import com.roamly.backend.entity.User;

import com.roamly.backend.repository.BookingRepository;
import com.roamly.backend.repository.BookingTravellerRepository;
import com.roamly.backend.repository.TravelPackageRepository;
import com.roamly.backend.repository.UserRepository;

import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    private static final List<String> FILTER_STATUSES =
            List.of("PENDING", "CONFIRMED", "REJECTED", "CANCELLED");

    private static final List<String> ADMIN_TARGET_STATUSES =
            List.of("CONFIRMED", "REJECTED", "CANCELLED");

    private static final List<String> PAYMENT_METHODS =
            List.of("DEMO_UPI", "DEMO_CARD", "DEMO_NET_BANKING");

    private final BookingRepository bookingRepository;
    private final BookingTravellerRepository travellerRepository;
    private final UserRepository userRepository;
    private final TravelPackageRepository travelPackageRepository;

    public BookingService(
            BookingRepository bookingRepository,
            BookingTravellerRepository travellerRepository,
            UserRepository userRepository,
            TravelPackageRepository travelPackageRepository) {

        this.bookingRepository = bookingRepository;
        this.travellerRepository = travellerRepository;
        this.userRepository = userRepository;
        this.travelPackageRepository = travelPackageRepository;
    }

    // ============================================
    // DEMO PAYMENT
    // ============================================

    @Transactional
    public DemoPaymentResponse processDemoPayment(
            DemoPaymentRequest request,
            String email) {

        String paymentMethod = request.getPaymentMethod()
                .trim()
                .toUpperCase();

        String paymentOutcome = request.getPaymentOutcome()
                .trim()
                .toUpperCase();

        if (!PAYMENT_METHODS.contains(paymentMethod)) {
            throw badRequest("Invalid demo payment method");
        }

        if (!"SUCCESS".equals(paymentOutcome)
                && !"FAILURE".equals(paymentOutcome)) {
            throw badRequest("Invalid payment outcome");
        }

        // PAYMENT FAILURE - NO BOOKING CREATED

        if ("FAILURE".equals(paymentOutcome)) {

            return new DemoPaymentResponse(
                    false,
                    "Demo payment failed. No booking was created.",
                    "DEMO_FAILED",
                    paymentMethod,
                    null,
                    null
            );
        }

        // PAYMENT SUCCESS - CREATE CONFIRMED BOOKING

        BookingResponse bookingResponse = createPaidBooking(
                request.getBookingRequest(),
                email,
                paymentMethod
        );

        Booking savedBooking = bookingRepository
                .findByBookingReference(
                        bookingResponse.getBookingReference())
                .orElseThrow(this::bookingNotFound);

        return new DemoPaymentResponse(
                true,
                "Demo payment successful. Your booking is confirmed.",
                savedBooking.getPaymentStatus(),
                savedBooking.getPaymentMethod(),
                savedBooking.getPaymentReference(),
                savedBooking.getBookingReference()
        );
    }

    // ============================================
    // CREATE PAID BOOKING
    // ============================================

    private BookingResponse createPaidBooking(
            BookingRequest request,
            String email,
            String paymentMethod) {

        User user = findUser(email);

        if (request == null || request.getPackageInfo() == null) {
            throw badRequest("Booking package details are required");
        }

        if (request.getDepartureCity() == null
                || request.getTransport() == null) {
            throw badRequest("Departure and transport details are required");
        }

        BookingRequest.TravellerDetails travellerDetails =
                request.getTravellerDetails();

        BookingRequest.Pricing pricing = request.getPricing();

        if (travellerDetails == null ||
                travellerDetails.getPrimaryTraveller() == null) {
            throw badRequest("Primary traveller details are required");
        }

        if (pricing == null ||
                pricing.getPackagePricePerPerson() == null ||
                pricing.getTransportFarePerPerson() == null ||
                pricing.getTotalEstimatedPrice() == null) {
            throw badRequest("Pricing details are required");
        }

        if (request.getTravellers() == null
                || request.getTravellers() < 1) {
            throw badRequest("Traveller count is invalid");
        }

        int additionalCount =
                travellerDetails.getAdditionalTravellers() == null
                        ? 0
                        : travellerDetails.getAdditionalTravellers().size();

        if (additionalCount + 1 != request.getTravellers()) {
            throw badRequest(
                    "Traveller count does not match traveller details");
        }

        if (pricing.getTravellers() != null &&
                !pricing.getTravellers().equals(request.getTravellers())) {

            throw badRequest("Pricing traveller count is incorrect");
        }

        // SERVER-SIDE PACKAGE AND PRICE VALIDATION

        TravelPackage travelPackage = travelPackageRepository
                .findById(request.getPackageInfo().getId())
                .orElseThrow(() ->
                        badRequest("Selected package is not available"));

        PackageDuration selectedDuration = travelPackage.getDurations()
                .stream()
                .filter(item -> item.getDuration().equals(request.getDuration()))
                .findFirst()
                .orElseThrow(() -> badRequest(
                        "Selected duration is not available for this package"));

        BigDecimal packagePrice = selectedDuration.getPricePerPerson();

        if (pricing.getPackagePricePerPerson().compareTo(packagePrice) != 0) {
            throw badRequest(
                    "Package price has changed. Please refresh and try again");
        }

        BigDecimal transportFare = pricing.getTransportFarePerPerson();

        if (transportFare.compareTo(BigDecimal.ZERO) < 0) {
            throw badRequest("Transport fare cannot be negative");
        }

        BigDecimal expectedTotal =
                packagePrice
                        .add(transportFare)
                        .multiply(BigDecimal.valueOf(request.getTravellers()))
                        .setScale(2, RoundingMode.HALF_UP);

        if (expectedTotal.compareTo(
                pricing.getTotalEstimatedPrice()) != 0) {

            throw badRequest("Booking price calculation is incorrect");
        }

        // BUILD BOOKING

        Booking booking = new Booking();

        booking.setUser(user);

        booking.setPackageId(travelPackage.getId());
        booking.setPackageTitle(travelPackage.getTitle());

        booking.setDestination(valueOrDefault(
                travelPackage.getDestinationName(),
                request.getPackageInfo().getDestination()));

        booking.setCountry(valueOrDefault(
                travelPackage.getCountry(),
                request.getPackageInfo().getCountry()));

        booking.setPackageImage(valueOrDefault(
                travelPackage.getImage(),
                request.getPackageInfo().getImage()));

        booking.setDuration(request.getDuration());
        booking.setTravellers(request.getTravellers());
        booking.setTravelDate(request.getTravelDate());

        booking.setDepartureCityId(
                request.getDepartureCity().getId());

        booking.setDepartureCityName(
                request.getDepartureCity().getName());

        booking.setDepartureCityState(
                request.getDepartureCity().getState());

        booking.setDepartureLocation(
                request.getDepartureLocation());

        booking.setTransportMode(
                request.getTransport().getMode());

        booking.setTransportName(
                request.getTransport().getName());

        booking.setPackagePricePerPerson(packagePrice);
        booking.setTransportFarePerPerson(transportFare);
        booking.setTotalEstimatedPrice(expectedTotal);

        booking.setCurrency("INR");

        // PAYMENT DETAILS

        booking.setStatus("CONFIRMED");
        booking.setBookingReference(generateReference());

        booking.setPaymentStatus("DEMO_SUCCESS");
        booking.setPaymentMethod(paymentMethod);
        booking.setPaymentReference(generatePaymentReference());
        booking.setPaidAt(LocalDateTime.now());

        booking.setRefundStatus("NOT_APPLICABLE");
        booking.setRefundAmount(null);

        Booking savedBooking = bookingRepository.save(booking);

        // SAVE PRIMARY TRAVELLER

        BookingRequest.PrimaryTraveller primary =
                travellerDetails.getPrimaryTraveller();

        BookingTraveller primaryTraveller = buildTraveller(
                savedBooking,
                primary.getFirstName(),
                primary.getLastName(),
                primary.getAge(),
                true,
                primary.getIdProofType()
        );

        primaryTraveller.setEmail(primary.getEmail());
        primaryTraveller.setPhone(primary.getPhone());

        travellerRepository.save(primaryTraveller);

        // SAVE ADDITIONAL TRAVELLERS

        if (travellerDetails.getAdditionalTravellers() != null) {

            for (BookingRequest.AdditionalTraveller additional :
                    travellerDetails.getAdditionalTravellers()) {

                travellerRepository.save(buildTraveller(
                        savedBooking,
                        additional.getFirstName(),
                        additional.getLastName(),
                        additional.getAge(),
                        false,
                        additional.getIdProofType()
                ));
            }
        }

        return convertToResponse(savedBooking);
    }

    // ============================================
    // GET MY BOOKINGS
    // ============================================

    @Transactional(readOnly = true)
    public List<BookingResponse> getMyBookings(String email) {

        User user = findUser(email);

        return bookingRepository
                .findByUser_IdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // ============================================
    // GET INDIVIDUAL BOOKING DETAILS
    // ============================================

    @Transactional(readOnly = true)
    public BookingDetailsResponse getBookingDetails(
            String bookingReference,
            String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(this::bookingNotFound);

        Booking booking = bookingRepository
                .findByBookingReference(bookingReference)
                .orElseThrow(this::bookingNotFound);

        if (!booking.getUser().getId().equals(user.getId())) {
            throw bookingNotFound();
        }

        return convertToDetailsResponse(booking);
    }

    // ============================================
    // ADMIN - GET ALL BOOKINGS
    // ============================================

    @Transactional(readOnly = true)
    public List<BookingDetailsResponse> getAllBookings() {

        return bookingRepository
                .findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream()
                .map(this::convertToDetailsResponse)
                .toList();
    }

    // ============================================
    // ADMIN - GET BOOKINGS BY STATUS
    // ============================================

    @Transactional(readOnly = true)
    public List<BookingDetailsResponse> getBookingsByStatus(
            String status) {

        String normalizedStatus =
                status == null ? "" : status.trim().toUpperCase();

        if (!FILTER_STATUSES.contains(normalizedStatus)) {
            throw badRequest(
                    "Invalid booking status. Use PENDING, CONFIRMED, REJECTED or CANCELLED");
        }

        return bookingRepository
                .findByStatusOrderByCreatedAtDesc(normalizedStatus)
                .stream()
                .map(this::convertToDetailsResponse)
                .toList();
    }

    // ============================================
    // ADMIN - UPDATE BOOKING STATUS
    // ============================================

    @Transactional
    public BookingResponse updateBookingStatus(
            String bookingReference,
            String newStatus,
            String reason) {

        String normalizedStatus =
                newStatus == null ? "" : newStatus.trim().toUpperCase();

        if (!ADMIN_TARGET_STATUSES.contains(normalizedStatus)) {
            throw badRequest(
                    "Status must be CONFIRMED, REJECTED or CANCELLED");
        }

        Booking booking = bookingRepository
                .findByBookingReference(bookingReference)
                .orElseThrow(this::bookingNotFound);

        String currentStatus = booking.getStatus();

        // PENDING -> CONFIRMED (LEGACY BOOKINGS)

        if ("CONFIRMED".equals(normalizedStatus)) {

            if (!"PENDING".equals(currentStatus)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Only pending bookings can be confirmed");
            }

            booking.setStatus("CONFIRMED");
        }

        // PENDING / CONFIRMED -> REJECTED

        else if ("REJECTED".equals(normalizedStatus)) {

            if (!"PENDING".equals(currentStatus)
                    && !"CONFIRMED".equals(currentStatus)) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Only pending or confirmed bookings can be rejected");
            }

            validateReason(reason);

            booking.setStatus("REJECTED");
            booking.setCancellationReason(reason.trim());
            booking.setCancelledAt(LocalDateTime.now());

            processDemoRefund(booking);
        }

        // CONFIRMED -> CANCELLED

        else if ("CANCELLED".equals(normalizedStatus)) {

            if (!"CONFIRMED".equals(currentStatus)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Only confirmed bookings can be cancelled");
            }

            validateReason(reason);

            booking.setStatus("CANCELLED");
            booking.setCancellationReason(reason.trim());
            booking.setCancelledAt(LocalDateTime.now());

            processDemoRefund(booking);
        }

        return convertToResponse(bookingRepository.save(booking));
    }

    // ============================================
    // DEMO REFUND
    // ============================================

    private void processDemoRefund(Booking booking) {

        if ("DEMO_SUCCESS".equals(booking.getPaymentStatus())) {

            booking.setPaymentStatus("DEMO_REFUNDED");

            booking.setRefundStatus("COMPLETED");
            booking.setRefundAmount(
                    booking.getTotalEstimatedPrice());

            booking.setRefundedAt(LocalDateTime.now());

        } else {

            // LEGACY / UNPAID BOOKING

            booking.setRefundStatus("NOT_APPLICABLE");
            booking.setRefundAmount(null);
        }
    }

    // ============================================
    // ADMIN - DASHBOARD STATISTICS
    // ============================================

    @Transactional(readOnly = true)
    public AdminDashboardStatsResponse getDashboardStats() {

        AdminDashboardStatsResponse response =
                new AdminDashboardStatsResponse();

        response.setTotalBookings(
                bookingRepository.count());

        response.setPendingBookings(
                bookingRepository.countByStatus("PENDING"));

        response.setConfirmedBookings(
                bookingRepository.countByStatus("CONFIRMED"));

        response.setRejectedBookings(
                bookingRepository.countByStatus("REJECTED"));

        response.setCancelledBookings(
                bookingRepository.countByStatus("CANCELLED"));

        response.setTotalTravellers(
                bookingRepository.getTotalTravellers());

        response.setTotalBookingValue(
                bookingRepository.getTotalBookingValue());

        return response;
    }

    // ============================================
    // HELPERS
    // ============================================

    private void validateReason(String reason) {

        if (reason == null || reason.isBlank()) {
            throw badRequest(
                    "A reason is required for rejection or cancellation");
        }

        if (reason.trim().length() > 1000) {
            throw badRequest(
                    "Reason cannot exceed 1000 characters");
        }
    }

    private User findUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "User not found"));
    }

    private ResponseStatusException bookingNotFound() {

        return new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Booking not found");
    }

    private ResponseStatusException badRequest(String message) {

        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST, message);
    }

    private String valueOrDefault(String value, String fallback) {

        return (value == null || value.isBlank()) ? fallback : value;
    }

    private String generateReference() {

        String reference;

        do {
            reference = "ROAM-" +
                    UUID.randomUUID()
                            .toString()
                            .substring(0, 8)
                            .toUpperCase();

        } while (bookingRepository.existsByBookingReference(reference));

        return reference;
    }

    private String generatePaymentReference() {

        return "DEMO-PAY-" +
                UUID.randomUUID()
                        .toString()
                        .substring(0, 12)
                        .toUpperCase();
    }

    private BookingTraveller buildTraveller(
            Booking booking,
            String firstName,
            String lastName,
            Integer age,
            boolean primary,
            String idProofType) {

        if (age == null || age < 0) {
            throw badRequest("Traveller age is invalid");
        }

        BookingTraveller traveller = new BookingTraveller();

        traveller.setBooking(booking);
        traveller.setFullName(firstName + " " + lastName);
        traveller.setAge(age);
        traveller.setTravellerType(age < 18 ? "Child" : "Adult");
        traveller.setPrimaryTraveller(primary);
        traveller.setIdProofType(idProofType);

        return traveller;
    }

    // ============================================
    // MAPPERS
    // ============================================

    private BookingDetailsResponse convertToDetailsResponse(
            Booking booking) {

        BookingDetailsResponse response =
                new BookingDetailsResponse();

        response.setId(booking.getId());
        response.setBookingReference(booking.getBookingReference());

        // CUSTOMER DETAILS

        User customer = booking.getUser();

        if (customer != null) {

            String fullName =
                    ((customer.getFirstName() == null ? "" : customer.getFirstName())
                    + " "
                    + (customer.getLastName() == null ? "" : customer.getLastName()))
                    .trim();

            response.setCustomerName(fullName);
            response.setCustomerEmail(customer.getEmail());
            response.setCustomerPhone(customer.getPhone());
        }

        // PACKAGE DETAILS

        response.setPackageId(booking.getPackageId());
        response.setPackageTitle(booking.getPackageTitle());
        response.setDestination(booking.getDestination());
        response.setCountry(booking.getCountry());
        response.setPackageImage(booking.getPackageImage());

        // TRIP DETAILS

        response.setDuration(booking.getDuration());
        response.setTravellers(booking.getTravellers());
        response.setTravelDate(booking.getTravelDate());

        // DEPARTURE DETAILS

        response.setDepartureCityId(booking.getDepartureCityId());
        response.setDepartureCityName(booking.getDepartureCityName());
        response.setDepartureCityState(booking.getDepartureCityState());
        response.setDepartureLocation(booking.getDepartureLocation());

        // TRANSPORT DETAILS

        response.setTransportMode(booking.getTransportMode());
        response.setTransportName(booking.getTransportName());

        // PRICING DETAILS

        response.setPackagePricePerPerson(
                booking.getPackagePricePerPerson());

        response.setTransportFarePerPerson(
                booking.getTransportFarePerPerson());

        response.setTotalEstimatedPrice(
                booking.getTotalEstimatedPrice());

        response.setCurrency(booking.getCurrency());

        // BOOKING DETAILS

        response.setStatus(booking.getStatus());
        response.setCreatedAt(booking.getCreatedAt());

        // PAYMENT DETAILS

        response.setPaymentStatus(booking.getPaymentStatus());
        response.setPaymentMethod(booking.getPaymentMethod());
        response.setPaymentReference(booking.getPaymentReference());
        response.setPaidAt(booking.getPaidAt());

        // CANCELLATION AND REFUND DETAILS

        response.setCancellationReason(
                booking.getCancellationReason());

        response.setCancelledAt(
                booking.getCancelledAt());

        response.setRefundStatus(
                booking.getRefundStatus());

        response.setRefundAmount(
                booking.getRefundAmount());

        response.setRefundedAt(
                booking.getRefundedAt());

        // TRAVELLER DETAILS

        List<BookingDetailsResponse.TravellerInfo> travellerInfo =
                travellerRepository.findByBooking_Id(booking.getId())
                        .stream()
                        .sorted((a, b) -> Boolean.compare(
                                Boolean.TRUE.equals(b.getPrimaryTraveller()),
                                Boolean.TRUE.equals(a.getPrimaryTraveller())))
                        .map(this::convertToTravellerInfo)
                        .toList();

        response.setTravellerDetails(travellerInfo);

        return response;
    }

    private BookingDetailsResponse.TravellerInfo convertToTravellerInfo(
            BookingTraveller traveller) {

        BookingDetailsResponse.TravellerInfo info =
                new BookingDetailsResponse.TravellerInfo();

        info.setId(traveller.getId());
        info.setFullName(traveller.getFullName());
        info.setAge(traveller.getAge());
        info.setTravellerType(traveller.getTravellerType());
        info.setPrimaryTraveller(traveller.getPrimaryTraveller());
        info.setEmail(traveller.getEmail());
        info.setPhone(traveller.getPhone());
        info.setIdProofType(traveller.getIdProofType());

        return info;
    }

    private BookingResponse convertToResponse(Booking booking) {

        BookingResponse response = new BookingResponse();

        response.setId(booking.getId());
        response.setBookingReference(booking.getBookingReference());
        response.setPackageTitle(booking.getPackageTitle());
        response.setDestination(booking.getDestination());
        response.setTravelDate(booking.getTravelDate());
        response.setTravellers(booking.getTravellers());
        response.setTotalEstimatedPrice(booking.getTotalEstimatedPrice());
        response.setCurrency(booking.getCurrency());
        response.setStatus(booking.getStatus());
        response.setCreatedAt(booking.getCreatedAt());

        // PAYMENT DETAILS

        response.setPaymentStatus(booking.getPaymentStatus());
        response.setPaymentMethod(booking.getPaymentMethod());
        response.setPaymentReference(booking.getPaymentReference());
        response.setPaidAt(booking.getPaidAt());

        // CANCELLATION AND REFUND DETAILS

        response.setCancellationReason(
                booking.getCancellationReason());

        response.setCancelledAt(
                booking.getCancelledAt());

        response.setRefundStatus(
                booking.getRefundStatus());

        response.setRefundAmount(
                booking.getRefundAmount());

        response.setRefundedAt(
                booking.getRefundedAt());

        return response;
    }
}
