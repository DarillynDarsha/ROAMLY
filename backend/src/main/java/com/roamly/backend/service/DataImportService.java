package com.roamly.backend.service;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.io.InputStream;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

@Configuration
public class DataImportService {

    private final JdbcTemplate jdbcTemplate;
    private final JsonMapper jsonMapper;
    private final TransactionTemplate transactionTemplate;

    public DataImportService(
            JdbcTemplate jdbcTemplate,
            PlatformTransactionManager transactionManager
    ) {
        this.jdbcTemplate = jdbcTemplate;
        this.jsonMapper = JsonMapper.builder().build();
        this.transactionTemplate =
                new TransactionTemplate(transactionManager);
    }

    @Bean
    public ApplicationRunner importRoamlyData() {

        return args -> transactionTemplate.execute(status -> {

            try {
                importData();
            } catch (Exception exception) {
                status.setRollbackOnly();
                throw new IllegalStateException(
                        "ROAMLY data import failed.",
                        exception
                );
            }

            return null;
        });
    }

    private void importData() throws Exception {

        Integer destinationCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM destinations",
                Integer.class
        );

        Integer packageCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM travel_packages",
                Integer.class
        );

        if (destinationCount == null || packageCount == null) {
            throw new IllegalStateException(
                    "Unable to verify existing database records."
            );
        }

        if (destinationCount == 32 && packageCount == 26) {

            System.out.println(
                    "ROAMLY DATA IMPORT SKIPPED: Data already imported."
            );

            return;
        }

        if (destinationCount != 0 || packageCount != 0) {

            throw new IllegalStateException(
                    "Partial destination/package data detected. "
                    + "Import stopped to prevent duplicates."
            );
        }

        JsonNode destinations;
        JsonNode packages;

        try (
                InputStream destinationStream =
                        new ClassPathResource(
                                "data/destinations.json"
                        ).getInputStream();

                InputStream packageStream =
                        new ClassPathResource(
                                "data/packages.json"
                        ).getInputStream()
        ) {
            destinations = jsonMapper.readTree(destinationStream);
            packages = jsonMapper.readTree(packageStream);
        }

        if (!destinations.isArray() || !packages.isArray()) {

            throw new IllegalStateException(
                    "Invalid ROAMLY JSON data format."
            );
        }

        Map<String, Long> destinationIds = new HashMap<>();

        importDestinations(destinations, destinationIds);
        importPackages(packages, destinationIds);

        System.out.println("--------------------------------");
        System.out.println("ROAMLY DATA IMPORT COMPLETED");
        System.out.println("Destinations: " + destinations.size());
        System.out.println("Packages: " + packages.size());
        System.out.println("--------------------------------");
    }

    private void importDestinations(
            JsonNode destinations,
            Map<String, Long> destinationIds
    ) {

        for (JsonNode destination : destinations) {

            long id = destination.path("id").asLong();

            jdbcTemplate.update(
                    """
                    INSERT INTO destinations
                    (
                        id, name, country, region, category,
                        image, price, duration, description, featured
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    id,
                    text(destination, "name"),
                    text(destination, "country"),
                    text(destination, "region"),
                    text(destination, "category"),
                    text(destination, "image"),
                    decimal(destination, "price"),
                    text(destination, "duration"),
                    text(destination, "description"),
                    destination.path("featured").asBoolean(false)
            );

            destinationIds.put(
                    normalize(text(destination, "name")),
                    id
            );

            JsonNode highlights = destination.path("highlights");

            for (int i = 0; i < highlights.size(); i++) {

                jdbcTemplate.update(
                        """
                        INSERT INTO destination_highlights
                        (destination_id, highlight, display_order)
                        VALUES (?, ?, ?)
                        """,
                        id,
                        highlights.get(i).asString(),
                        i
                );
            }

            JsonNode places = destination.path("places");

            for (int i = 0; i < places.size(); i++) {

                JsonNode place = places.get(i);

                jdbcTemplate.update(
                        """
                        INSERT INTO destination_places
                        (
                            name, image, description,
                            destination_id, display_order
                        )
                        VALUES (?, ?, ?, ?, ?)
                        """,
                        text(place, "name"),
                        text(place, "image"),
                        text(place, "description"),
                        id,
                        i
                );
            }
        }
    }

    private void importPackages(
            JsonNode packages,
            Map<String, Long> destinationIds
    ) {

        for (JsonNode travelPackage : packages) {

            long packageId = travelPackage.path("id").asLong();

            String destinationName =
                    text(travelPackage, "destination");

            Long destinationId = resolveDestinationId(
                    destinationName,
                    destinationIds
            );

            if (destinationId == null) {

                throw new IllegalStateException(
                        "Destination not found for package: "
                        + text(travelPackage, "title")
                        + " -> " + destinationName
                );
            }

            jdbcTemplate.update(
                    """
                    INSERT INTO travel_packages
                    (
                        id, slug, title, destination_id,
                        destination_name, country, region,
                        category, image, description, featured, tag
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    packageId,
                    text(travelPackage, "slug"),
                    text(travelPackage, "title"),
                    destinationId,
                    destinationName,
                    text(travelPackage, "country"),
                    text(travelPackage, "region"),
                    text(travelPackage, "category"),
                    text(travelPackage, "image"),
                    text(travelPackage, "description"),
                    travelPackage.path("featured").asBoolean(false),
                    text(travelPackage, "tag")
            );

            importPackageDurations(packageId, travelPackage);
            importPackageHighlights(packageId, travelPackage);
            importPackageInclusions(packageId, travelPackage);
            importPackageExclusions(packageId, travelPackage);
        }
    }

    private void importPackageDurations(
            long packageId,
            JsonNode travelPackage
    ) {

        JsonNode durations = travelPackage.path("durationPrices");

        for (int i = 0; i < durations.size(); i++) {

            JsonNode duration = durations.get(i);

            jdbcTemplate.update(
                    """
                    INSERT INTO package_durations
                    (
                        package_id, duration,
                        price_per_person, display_order
                    )
                    VALUES (?, ?, ?, ?)
                    """,
                    packageId,
                    duration.path("duration").asInt(),
                    decimal(duration, "pricePerPerson"),
                    i
            );
        }
    }

    private void importPackageHighlights(
            long packageId,
            JsonNode travelPackage
    ) {

        JsonNode highlights = travelPackage.path("highlights");

        for (int i = 0; i < highlights.size(); i++) {

            jdbcTemplate.update(
                    """
                    INSERT INTO package_highlights
                    (package_id, highlight, display_order)
                    VALUES (?, ?, ?)
                    """,
                    packageId,
                    highlights.get(i).asString(),
                    i
            );
        }
    }

    private void importPackageInclusions(
            long packageId,
            JsonNode travelPackage
    ) {

        JsonNode inclusions = travelPackage.path("inclusions");

        for (int i = 0; i < inclusions.size(); i++) {

            jdbcTemplate.update(
                    """
                    INSERT INTO package_inclusions
                    (package_id, inclusion, display_order)
                    VALUES (?, ?, ?)
                    """,
                    packageId,
                    inclusions.get(i).asString(),
                    i
            );
        }
    }

    private void importPackageExclusions(
            long packageId,
            JsonNode travelPackage
    ) {

        JsonNode exclusions = travelPackage.path("exclusions");

        for (int i = 0; i < exclusions.size(); i++) {

            jdbcTemplate.update(
                    """
                    INSERT INTO package_exclusions
                    (package_id, exclusion, display_order)
                    VALUES (?, ?, ?)
                    """,
                    packageId,
                    exclusions.get(i).asString(),
                    i
            );
        }
    }

    private Long resolveDestinationId(
            String name,
            Map<String, Long> destinationIds
    ) {

        String normalized = normalize(name);

        Map<String, String> aliases = Map.of(
                "port blair", "andaman islands",
                "interlaken", "swiss alps",
                "malé", "maldives"
        );

        String resolvedName = aliases.getOrDefault(
                normalized,
                normalized
        );

        return destinationIds.get(resolvedName);
    }

    private String normalize(String value) {

        return value == null
                ? ""
                : value.trim().toLowerCase(Locale.ROOT);
    }

    private String text(JsonNode node, String field) {

        JsonNode value = node.get(field);

        return value == null || value.isNull()
                ? null
                : value.asString();
    }

    private BigDecimal decimal(JsonNode node, String field) {

        JsonNode value = node.get(field);

        if (value == null || value.isNull()) {
            return null;
        }

        return value.isNumber()
                ? value.decimalValue()
                : new BigDecimal(value.asString());
    }
}
