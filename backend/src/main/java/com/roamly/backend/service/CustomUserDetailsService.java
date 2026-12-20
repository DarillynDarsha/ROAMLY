package com.roamly.backend.service;

import com.roamly.backend.entity.User;
import com.roamly.backend.repository.UserRepository;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email)
            throws UsernameNotFoundException {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new UsernameNotFoundException("User not found"));

        return org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(user.getPassword())
                .authorities(toAuthorities(user.getRole()))
                .build();
    }

    // "admin", "ADMIN" and "ROLE_ADMIN" all become ROLE_ADMIN
    private List<SimpleGrantedAuthority> toAuthorities(String role) {

        String normalized = role == null
                ? "CUSTOMER"
                : role.trim().toUpperCase(Locale.ROOT);

        if (!normalized.startsWith("ROLE_")) {
            normalized = "ROLE_" + normalized;
        }

        return List.of(new SimpleGrantedAuthority(normalized));
    }
}
