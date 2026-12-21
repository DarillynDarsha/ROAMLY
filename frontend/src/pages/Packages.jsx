import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  MapPin,
  Clock3,
  ArrowUpRight,
  SlidersHorizontal,
  Compass,
  ChevronDown,
  ArrowRight,
  Sparkles,
} from "lucide-react";

import Navbar from "../components/navigation/Navbar";
import api from "../services/api";
import { packages as fallbackPackages } from "../data/packages";

import "../styles/Packages.css";

const defaultCategories = [
  "All",
  "Beach",
  "Mountain",
  "Nature",
  "City",
];

const defaultRegions = [
  "All Regions",
  "India",
  "Asia",
  "Europe",
  "Middle East",
];

const destinationAliases = {
  "Andaman Islands": "Port Blair",
  "Swiss Alps": "Interlaken",
  Maldives: "Malé",
};

const CACHE_KEY = "roamly_packages_cache_v1";

// NORMALIZE BACKEND AND STATIC PACKAGE DATA

const normalizePackage = (item) => {
  let durationOptions = [];
  let pricePerPerson = {};

  // Backend package format
  if (Array.isArray(item.durations) && item.durations.length > 0) {
    const durations = item.durations
      .map((duration) => ({
        duration: Number(duration.duration),
        price: Number(duration.pricePerPerson),
      }))
      .filter(
        (duration) =>
          Number.isFinite(duration.duration) &&
          Number.isFinite(duration.price) &&
          duration.duration > 0 &&
          duration.price > 0
      );

    durationOptions = durations.map((item) => item.duration);

    pricePerPerson = Object.fromEntries(
      durations.map((item) => [item.duration, item.price])
    );
  } else {
    // Static fallback package format
    durationOptions = (item.durationOptions || [])
      .map(Number)
      .filter(
        (duration) =>
          Number.isFinite(duration) && duration > 0
      );

    pricePerPerson =
      typeof item.pricePerPerson === "object" &&
      item.pricePerPerson !== null
        ? Object.fromEntries(
            Object.entries(item.pricePerPerson).map(
              ([duration, price]) => [
                Number(duration),
                Number(price),
              ]
            )
          )
        : {};
  }

  return {
    ...item,

    destination:
      item.destinationName ||
      item.destination?.name ||
      item.destination ||
      "",

    country: item.country || "",
    region: item.region || "",

    durationOptions,

    pricePerPerson,

    highlights: (item.highlights || [])
      .map((item) =>
        typeof item === "string" ? item : item.highlight
      )
      .filter(Boolean),

    inclusions: (item.inclusions || [])
      .map((item) =>
        typeof item === "string" ? item : item.inclusion
      )
      .filter(Boolean),

    exclusions: (item.exclusions || [])
      .map((item) =>
        typeof item === "string" ? item : item.exclusion
      )
      .filter(Boolean),

    featured: Boolean(item.featured),
    tag: item.tag || "Explore",
  };
};

// INITIAL DATA: CACHE FIRST, STATIC FALLBACK NEXT

function getInitialPackages() {
  try {
    const cachedData = localStorage.getItem(CACHE_KEY);

    if (cachedData) {
      const parsedData = JSON.parse(cachedData);

      if (Array.isArray(parsedData) && parsedData.length > 0) {
        return parsedData.map(normalizePackage);
      }
    }
  } catch (error) {
    console.warn("Unable to read package cache:", error);
  }

  return fallbackPackages.map(normalizePackage);
}

function Packages() {
  const [searchParams] = useSearchParams();

  const requestedDestination =
    searchParams.get("destination")?.trim() || "";

  const packageDestination =
    destinationAliases[requestedDestination] ||
    requestedDestination;

  const [packages, setPackages] = useState(getInitialPackages);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [region, setRegion] = useState("All Regions");
  const [sortBy, setSortBy] = useState("featured");
  const [duration, setDuration] = useState("all");

  // AUTOMATIC BACKEND SYNC AND RETRY

  useEffect(() => {
    let isMounted = true;
    let retryTimer;

    const retryIntervals = [
      5000,
      10000,
      15000,
      30000,
      60000,
    ];

    let retryCount = 0;

    const fetchPackages = async () => {
      try {
        const response = await api.get("/packages");

        if (!isMounted) return;

        const packageData = Array.isArray(response.data)
          ? response.data
          : response.data?.content;

        if (
          !Array.isArray(packageData) ||
          packageData.length === 0
        ) {
          throw new Error("Invalid packages response.");
        }

        const normalizedPackages = packageData.map(normalizePackage);

        // Update packages with latest backend data
        setPackages(normalizedPackages);
        setError("");

        // Cache successful backend response
        try {
          localStorage.setItem(
            CACHE_KEY,
            JSON.stringify(packageData)
          );
        } catch (storageError) {
          console.warn(
            "Unable to save package cache:",
            storageError
          );
        }

        console.log("ROAMLY: Packages synced successfully.");

        // SUCCESS: STOP RETRYING

      } catch (err) {
        if (!isMounted) return;

        console.warn(
          "Package API unavailable. Keeping existing data.",
          err.message
        );

        // Existing static or cached packages remain visible.
        // Retry only when the API request fails.

        const delay =
          retryIntervals[
            Math.min(retryCount, retryIntervals.length - 1)
          ];

        retryCount++;

        console.log(
          `ROAMLY: Retrying packages in ${delay / 1000} seconds.`
        );

        retryTimer = setTimeout(fetchPackages, delay);
      }
    };

    // Background API request
    fetchPackages();

    return () => {
      isMounted = false;
      clearTimeout(retryTimer);
    };
  }, []);

  // AVAILABLE CATEGORIES

  const categories = useMemo(() => {
    const available = [
      ...new Set(
        packages
          .map((item) => item.category)
          .filter(Boolean)
      ),
    ];

    return [
      "All",
      ...new Set([...defaultCategories.slice(1), ...available]),
    ];
  }, [packages]);

  // AVAILABLE REGIONS

  const regions = useMemo(() => {
    const available = [
      ...new Set(
        packages
          .map((item) => item.region)
          .filter(Boolean)
      ),
    ];

    return [
      "All Regions",
      ...new Set([...defaultRegions.slice(1), ...available]),
    ];
  }, [packages]);

  // FILTER AND SORT PACKAGES

  const filteredPackages = useMemo(() => {
    let result = [...packages];

    if (packageDestination) {
      result = result.filter(
        (item) =>
          item.destination?.toLowerCase() ===
          packageDestination.toLowerCase()
      );
    }

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter(
        (item) =>
          item.title?.toLowerCase().includes(query) ||
          item.destination?.toLowerCase().includes(query) ||
          item.country?.toLowerCase().includes(query)
      );
    }

    if (category !== "All") {
      result = result.filter(
        (item) => item.category === category
      );
    }

    if (region !== "All Regions") {
      result = result.filter(
        (item) => item.region === region
      );
    }

    if (duration !== "all") {
      result = result.filter((item) =>
        item.durationOptions.includes(Number(duration))
      );
    }

    if (sortBy === "price-low") {
      result.sort(
        (a, b) =>
          getStartingPrice(a) - getStartingPrice(b)
      );
    }

    if (sortBy === "price-high") {
      result.sort(
        (a, b) =>
          getStartingPrice(b) - getStartingPrice(a)
      );
    }

    if (sortBy === "featured") {
      result.sort(
        (a, b) => Number(b.featured) - Number(a.featured)
      );
    }

    return result;
  }, [
    packages,
    search,
    category,
    region,
    duration,
    sortBy,
    packageDestination,
  ]);

  // STARTING PRICE

  function getStartingPrice(item) {
    const prices = Object.values(item.pricePerPerson || {})
      .map(Number)
      .filter((price) => Number.isFinite(price) && price > 0);

    return prices.length > 0 ? Math.min(...prices) : 0;
  }

  // CLEAR FILTERS

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setRegion("All Regions");
    setDuration("all");
    setSortBy("featured");
  };

  return (
    <>
      <Navbar />

      <main className="packages-page">
        <section className="packages-hero">
          <div className="packages-hero-overlay" />

          <div className="container packages-hero-content">
            <span className="packages-eyebrow">
              <Sparkles size={15} />
              DISCOVER YOUR NEXT JOURNEY
            </span>

            <h1>
              Travel experiences,
              <br />
              <span>made for you.</span>
            </h1>

            <p>
              Explore inspiring destinations, discover memorable
              experiences and customise your journey with ROAMLY.
            </p>

            <a href="#package-explorer" className="packages-hero-btn">
              Explore Packages
              <ArrowRight size={18} />
            </a>
          </div>

          <div className="packages-hero-bottom">
            <span>EXPLORE</span>
            <span>DISCOVER</span>
            <span>EXPERIENCE</span>
          </div>
        </section>

        <section
          className="packages-explorer-section"
          id="package-explorer"
        >
          <div className="container">
            <div className="packages-section-heading">
              <div>
                <span className="section-eyebrow">
                  FIND YOUR PERFECT TRIP
                </span>

                <h2>
                  {requestedDestination ? (
                    <>
                      Packages for{" "}
                      <span>{requestedDestination}.</span>
                    </>
                  ) : (
                    <>
                      Explore our <span>travel packages.</span>
                    </>
                  )}
                </h2>

                <p>
                  Choose a destination and customise your
                  preferred travel duration.
                </p>
              </div>

              <div className="packages-total-count">
                <strong>{filteredPackages.length}</strong>
                <span>Packages available</span>
              </div>
            </div>

            <div className="packages-search-bar">
              <Search size={21} />

              <input
                type="text"
                placeholder="Search destinations or packages..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="packages-clear-search"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="packages-filter-toolbar">
              <div className="packages-category-filters">
                {categories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={category === item ? "active" : ""}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="packages-filter-controls">
                <div className="packages-select-wrapper">
                  <SlidersHorizontal size={16} />

                  <select
                    value={region}
                    onChange={(event) =>
                      setRegion(event.target.value)
                    }
                    aria-label="Filter by region"
                  >
                    {regions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>

                  <ChevronDown size={15} />
                </div>

                <div className="packages-select-wrapper">
                  <Clock3 size={16} />

                  <select
                    value={duration}
                    onChange={(event) =>
                      setDuration(event.target.value)
                    }
                    aria-label="Filter by duration"
                  >
                    <option value="all">Any Duration</option>
                    <option value="2">2 Days</option>
                    <option value="3">3 Days</option>
                    <option value="4">4 Days</option>
                    <option value="5">5 Days</option>
                    <option value="7">7 Days</option>
                    <option value="10">10 Days</option>
                  </select>

                  <ChevronDown size={15} />
                </div>

                <div className="packages-select-wrapper">
                  <select
                    value={sortBy}
                    onChange={(event) =>
                      setSortBy(event.target.value)
                    }
                    aria-label="Sort packages"
                  >
                    <option value="featured">Featured</option>
                    <option value="price-low">
                      Price: Low to High
                    </option>
                    <option value="price-high">
                      Price: High to Low
                    </option>
                  </select>

                  <ChevronDown size={15} />
                </div>
              </div>
            </div>

            {/* PACKAGES GRID */}

            {filteredPackages.length > 0 ? (
              <div className="packages-grid">
                {filteredPackages.map((item) => (
                  <article className="package-card" key={item.id}>
                    <div className="package-card-image">
                      <img
                        src={item.image}
                        alt={item.destination}
                        loading="lazy"
                      />

                      <span className="package-card-tag">
                        {item.tag}
                      </span>

                      {item.featured && (
                        <span className="package-featured-label">
                          <Sparkles size={13} />
                          Featured
                        </span>
                      )}

                      <span className="package-card-region">
                        {item.region}
                      </span>
                    </div>

                    <div className="package-card-content">
                      <div className="package-card-location">
                        <MapPin size={15} />
                        {item.destination}, {item.country}
                      </div>

                      <h3>{item.title}</h3>

                      <p className="package-card-description">
                        {item.description}
                      </p>

                      <div className="package-card-highlights">
                        {item.highlights.slice(0, 2).map(
                          (highlight, index) => (
                            <span key={`${item.id}-${index}`}>
                              {highlight}
                            </span>
                          )
                        )}
                      </div>

                      <div className="package-card-divider" />

                      <div className="package-card-bottom">
                        <div className="package-card-price">
                          <span>Starting from</span>

                          <strong>
                            ₹
                            {new Intl.NumberFormat("en-IN").format(
                              getStartingPrice(item)
                            )}
                          </strong>

                          <small>per person</small>
                        </div>

                        <div className="package-card-duration">
                          <Clock3 size={15} />

                          <span>
                            {item.durationOptions.length === 1
                              ? `${item.durationOptions[0]} Days`
                              : item.durationOptions.length > 1
                                ? `${Math.min(
                                    ...item.durationOptions
                                  )}–${Math.max(
                                    ...item.durationOptions
                                  )} Days`
                                : "Duration varies"}
                          </span>
                        </div>
                      </div>

                      <Link
                        to={`/packages/${item.slug}`}
                        className="package-card-btn"
                      >
                        View Details
                        <ArrowUpRight size={17} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="packages-empty-state">
                <Compass size={42} />

                <h3>No packages found</h3>

                <p>
                  {requestedDestination
                    ? `We currently don't have packages available for ${requestedDestination}. Please explore other destinations.`
                    : "Try changing your search or filters to discover more travel experiences."}
                </p>

                <button type="button" onClick={clearFilters}>
                  Clear All Filters
                </button>

                {requestedDestination && (
                  <Link
                    to="/packages"
                    className="package-card-btn"
                  >
                    Explore All Packages
                    <ArrowRight size={17} />
                  </Link>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="packages-custom-section">
          <div className="container">
            <div className="packages-custom-card">
              <div>
                <span>YOUR JOURNEY, YOUR WAY</span>

                <h2>
                  Every traveller is different.
                  <br />
                  <strong>Make your trip yours.</strong>
                </h2>

                <p>
                  Choose your preferred duration, travel date
                  and number of travellers when exploring
                  a package.
                </p>
              </div>

              <div className="packages-custom-icon">
                <Compass size={66} strokeWidth={1.2} />
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

export default Packages;
