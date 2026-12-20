package com.roamly.backend.repository;

import com.roamly.backend.entity.Booking;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    Optional<Booking> findByBookingReference(String bookingReference);

    List<Booking> findByUser_IdOrderByCreatedAtDesc(Long userId);

    List<Booking> findByStatusOrderByCreatedAtDesc(String status);

    boolean existsByBookingReference(String bookingReference);

    long countByStatus(String status);

    long countByUser_Id(Long userId);

    @Query("""
        SELECT COALESCE(SUM(b.travellers), 0)
        FROM Booking b
        WHERE b.status NOT IN ('REJECTED', 'CANCELLED')
    """)
    Long getTotalTravellers();

    @Query("""
        SELECT COALESCE(SUM(b.totalEstimatedPrice), 0)
        FROM Booking b
        WHERE b.status NOT IN ('REJECTED', 'CANCELLED')
    """)
    BigDecimal getTotalBookingValue();
}
