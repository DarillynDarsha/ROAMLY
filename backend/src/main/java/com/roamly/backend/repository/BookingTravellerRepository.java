package com.roamly.backend.repository;

import com.roamly.backend.entity.BookingTraveller;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookingTravellerRepository
        extends JpaRepository<BookingTraveller, Long> {

    // Find all travellers belonging to a booking
    List<BookingTraveller> findByBooking_Id(Long bookingId);

}
