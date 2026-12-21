import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  MapPin,
  ArrowUpRight,
  ArrowRight,
  Compass,
  SlidersHorizontal,
  X,
  Clock3,
  Globe2,
} from "lucide-react";

import Navbar from "../components/navigation/Navbar";
import api from "../services/api";
import { destinations as fallbackDestinations } from "../data/destinations";

import "../styles/Destinations.css";

const categories = [
  "All",
  "Beach",
  "Mountain",
  "Nature",
  "City",
];

const CACHE_KEY = "roamly_destinations_cache_v1";

function getInitialDestinations() {
  try {
    const cachedData = localStorage.getItem(CACHE_KEY);

    if (cachedData) {
      const parsedData = JSON.parse(cachedData);

      if (Array.isArray(parsedData) && parsedData.length > 0) {
        return parsedData;
      }
    }
  } catch (error) {
    console.warn("Unable to read destination cache:", error);
  }

  return fallbackDestinations;
}

function Destinations() {
  const navigate = useNavigate();

  // Display cached/static destinations immediately
  const [destinations, setDestinations] = useState(
    getInitialDestinations
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortOrder, setSortOrder] = useState("featured");
  const [selectedDestination, setSelectedDestination] = useState(null);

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

    const fetchDestinations = async () => {
      try {
        const response = await api.get("/destinations");

        if (!isMounted) return;

        const destinationData = Array.isArray(response.data)
          ? response.data
          : response.data?.content;

        if (
          !Array.isArray(destinationData) ||
          destinationData.length === 0
        ) {
          throw new Error("Invalid destinations response.");
        }

        // Update latest backend data
        setDestinations(destinationData);
        setError("");

        // Save successful API response for future visits
        try {
          localStorage.setItem(
            CACHE_KEY,
            JSON.stringify(destinationData)
          );
        } catch (storageError) {
          console.warn(
            "Unable to save destination cache:",
            storageError
          );
        }

        console.log(
          "ROAMLY: Destinations synced successfully."
        );

        // SUCCESS: STOP RETRYING

      } catch (err) {
        if (!isMounted) return;

        console.warn(
          "Destination API unavailable. Keeping existing data.",
          err.message
        );

        // Keep static or cached destinations.
        // Retry only when the API request fails.

        const delay =
          retryIntervals[
            Math.min(retryCount, retryIntervals.length - 1)
          ];

        retryCount++;

        console.log(
          `ROAMLY: Retrying destinations in ${delay / 1000} seconds.`
        );

        retryTimer = setTimeout(fetchDestinations, delay);
      }
    };

    // First API request happens in the background
    fetchDestinations();

    return () => {
      isMounted = false;
      clearTimeout(retryTimer);
    };
  }, []);

  // FILTER AND SORT DESTINATIONS

  const filteredDestinations = useMemo(() => {
    let results = [...destinations];

    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();

      results = results.filter((destination) => {
        return (
          destination.name?.toLowerCase().includes(search) ||
          destination.country?.toLowerCase().includes(search) ||
          destination.region?.toLowerCase().includes(search)
        );
      });
    }

    if (activeCategory !== "All") {
      results = results.filter(
        (destination) => destination.category === activeCategory
      );
    }

    if (sortOrder === "price-low") {
      results.sort((a, b) => Number(a.price) - Number(b.price));
    }

    if (sortOrder === "price-high") {
      results.sort((a, b) => Number(b.price) - Number(a.price));
    }

    if (sortOrder === "featured") {
      results.sort(
        (a, b) => Number(b.featured) - Number(a.featured)
      );
    }

    return results;
  }, [destinations, searchTerm, activeCategory, sortOrder]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN").format(
      Number(price) || 0
    );
  };

  const resetFilters = () => {
    setSearchTerm("");
    setActiveCategory("All");
    setSortOrder("featured");
  };

  const openDestinationDetails = (destinationId) => {
    navigate(`/destinations/${destinationId}`);
  };

  return (
    <>
      <Navbar />

      <main className="destinations-page">

        {/* DESTINATION HERO */}

        <section className="destination-hero">
          <div className="destination-hero-image" />
          <div className="destination-hero-overlay" />

          <div className="container destination-hero-content">
            <span className="destination-eyebrow">
              <Compass size={15} />
              DISCOVER THE WORLD
            </span>

            <h1>
              Find Your Next
              <br />
              <span>Great Escape.</span>
            </h1>

            <p>
              From peaceful coastlines to breathtaking mountain
              landscapes, discover destinations worth travelling for.
            </p>

            <div className="destination-hero-stats">
              <div>
                <strong>
                  {String(destinations.length).padStart(2, "0")}+
                </strong>
                <span>Destinations</span>
              </div>

              <div>
                <strong>{categories.length - 1}</strong>
                <span>Travel Categories</span>
              </div>

              <div>
                <strong>01</strong>
                <span>Beautiful Planet</span>
              </div>
            </div>
          </div>

          <div className="destination-hero-caption">
            Explore beyond the ordinary
          </div>
        </section>

        {/* DESTINATION EXPLORER */}

        <section className="destination-explorer" id="destinations">
          <div className="container">

            <div className="destination-heading">
              <div>
                <span className="section-eyebrow">
                  EXPLORE PLACES
                </span>

                <h2 className="section-title">
                  Discover your next <span>destination.</span>
                </h2>

                <p className="section-description">
                  Find a place that matches your travel style.
                  Your next adventure starts here.
                </p>
              </div>
            </div>

            {/* SEARCH AND SORT */}

            <div className="destination-toolbar">
              <div className="destination-search">
                <Search size={19} />

                <input
                  type="text"
                  placeholder="Search destination or country..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  aria-label="Search destinations"
                />

                {searchTerm && (
                  <button
                    type="button"
                    className="clear-search"
                    onClick={() => setSearchTerm("")}
                    aria-label="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="destination-sort">
                <SlidersHorizontal size={17} />

                <select
                  value={sortOrder}
                  onChange={(event) => setSortOrder(event.target.value)}
                  aria-label="Sort destinations"
                >
                  <option value="featured">Featured first</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* CATEGORY FILTERS */}

            <div className="destination-categories">
              {categories.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={
                    activeCategory === category
                      ? "category-btn active"
                      : "category-btn"
                  }
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* RESULT INFORMATION */}

            <div className="destination-results">
              <p>
                Showing <strong>{filteredDestinations.length}</strong>{" "}
                destinations
              </p>

              {(searchTerm ||
                activeCategory !== "All" ||
                sortOrder !== "featured") && (
                <button
                  type="button"
                  onClick={resetFilters}
                >
                  Clear filters
                  <X size={14} />
                </button>
              )}
            </div>

            {/* DESTINATION GRID */}

            {filteredDestinations.length > 0 ? (

              <div className="destination-page-grid">
                {filteredDestinations.map((destination) => (
                  <article
                    className="destination-page-card"
                    key={destination.id}
                  >
                    <div className="destination-page-image">
                      <img
                        src={destination.image}
                        alt={`${destination.name}, ${destination.country}`}
                        loading="lazy"
                      />

                      {destination.featured && (
                        <span className="destination-featured">
                          FEATURED
                        </span>
                      )}

                      <span className="destination-category-tag">
                        {destination.category}
                      </span>

                      <button
                        type="button"
                        className="destination-card-arrow"
                        onClick={() =>
                          setSelectedDestination(destination)
                        }
                        aria-label={`Quick view ${destination.name}`}
                      >
                        <ArrowUpRight size={19} />
                      </button>
                    </div>

                    <div className="destination-page-info">
                      <div className="destination-page-location">
                        <MapPin size={14} />
                        {destination.country}
                      </div>

                      <h3>{destination.name}</h3>

                      <p className="destination-page-description">
                        {destination.description}
                      </p>

                      <div className="destination-card-footer">
                        <div>
                          <span>Starting from</span>

                          <strong>
                            ₹{formatPrice(destination.price)}
                          </strong>
                        </div>

                        <button
                          type="button"
                          className="destination-view-btn"
                          onClick={() =>
                            openDestinationDetails(destination.id)
                          }
                        >
                          Explore
                          <ArrowRight size={16} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

            ) : (

              /* EMPTY STATE */

              <div className="destination-empty">
                <Globe2 size={42} />

                <h3>No destinations found</h3>

                <p>
                  We couldn't find a destination matching your search.
                  Try another place or category.
                </p>

                <button
                  type="button"
                  className="primary-btn"
                  onClick={resetFilters}
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </section>

        {/* TRAVEL INSPIRATION */}

        <section className="destination-inspiration">
          <div className="container destination-inspiration-content">
            <span>YOUR NEXT JOURNEY STARTS HERE</span>

            <h2>
              The world is waiting.
              <br />
              Are you ready?
            </h2>

            <p>
              Explore new places, create unforgettable memories
              and make every journey meaningful.
            </p>

            <a
              href="/#packages"
              className="destination-inspiration-btn"
            >
              Discover Travel Packages
              <ArrowUpRight size={17} />
            </a>
          </div>
        </section>
      </main>

      {/* DESTINATION QUICK VIEW MODAL */}

      {selectedDestination && (
        <div
          className="destination-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedDestination(null);
            }
          }}
        >
          <div
            className="destination-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="destination-modal-title"
          >
            <button
              type="button"
              className="destination-modal-close"
              onClick={() => setSelectedDestination(null)}
              aria-label="Close destination details"
            >
              <X size={21} />
            </button>

            <img
              src={selectedDestination.image}
              alt={selectedDestination.name}
            />

            <div className="destination-modal-content">
              <span className="section-eyebrow">
                {selectedDestination.country}
              </span>

              <h2 id="destination-modal-title">
                {selectedDestination.name}
              </h2>

              <p>{selectedDestination.description}</p>

              <div className="destination-modal-meta">
                <span>
                  <Clock3 size={16} />
                  {selectedDestination.duration}
                </span>

                <span>
                  <MapPin size={16} />
                  {selectedDestination.region}
                </span>
              </div>

              <h4>Places to explore</h4>

              <div className="destination-highlights">
                {(selectedDestination.highlights || []).map(
                  (highlight, index) => (
                    <span key={`${highlight}-${index}`}>
                      {highlight}
                    </span>
                  )
                )}
              </div>

              <div className="destination-modal-price">
                <div>
                  <span>Starting from</span>

                  <strong>
                    ₹{formatPrice(selectedDestination.price)}
                  </strong>
                </div>

                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => setSelectedDestination(null)}
                >
                  Close Details
                </button>
              </div>

              <small>
                Indicative demo pricing. Final package pricing and
                availability will be shown during booking.
              </small>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Destinations;
