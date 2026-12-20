package com.roamly.backend.dto;

import java.time.LocalDateTime;

public class AdminCustomerResponse {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private LocalDateTime registeredAt;
    private long totalBookings;

    public AdminCustomerResponse(
            Long id,
            String name,
            String email,
            String phone,
            LocalDateTime registeredAt,
            long totalBookings) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.registeredAt = registeredAt;
        this.totalBookings = totalBookings;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public LocalDateTime getRegisteredAt() { return registeredAt; }
    public long getTotalBookings() { return totalBookings; }
}
