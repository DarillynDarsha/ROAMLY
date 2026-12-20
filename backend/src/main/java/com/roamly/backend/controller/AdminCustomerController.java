package com.roamly.backend.controller;

import com.roamly.backend.dto.AdminCustomerResponse;
import com.roamly.backend.service.AdminCustomerService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/customers")
public class AdminCustomerController {

    private final AdminCustomerService adminCustomerService;

    public AdminCustomerController(
            AdminCustomerService adminCustomerService) {
        this.adminCustomerService = adminCustomerService;
    }

    @GetMapping
    public ResponseEntity<List<AdminCustomerResponse>> getAllCustomers() {

        return ResponseEntity.ok(
                adminCustomerService.getAllCustomers()
        );
    }
}
