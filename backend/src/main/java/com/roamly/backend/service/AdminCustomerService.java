package com.roamly.backend.service;

import com.roamly.backend.dto.AdminCustomerResponse;
import com.roamly.backend.entity.User;
import com.roamly.backend.repository.UserRepository;
import com.roamly.backend.repository.BookingRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdminCustomerService {

    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;

    public AdminCustomerService(
            UserRepository userRepository,
            BookingRepository bookingRepository) {
        this.userRepository = userRepository;
        this.bookingRepository = bookingRepository;
    }

    public List<AdminCustomerResponse> getAllCustomers() {

        return userRepository
                .findByRoleOrderByCreatedAtDesc("CUSTOMER")
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    private AdminCustomerResponse convertToResponse(User user) {

        String name = user.getFirstName() + " " + user.getLastName();

        long totalBookings =
                bookingRepository.countByUser_Id(user.getId());

        return new AdminCustomerResponse(
                user.getId(),
                name,
                user.getEmail(),
                user.getPhone(),
                user.getCreatedAt(),
                totalBookings
        );
    }
}
