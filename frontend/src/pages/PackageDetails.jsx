import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  MapPin,
  Minus,
  Plus,
  Users,
  CalendarDays,
  ShieldCheck,
  Plane,
  Train,
  Bus,
  Car,
  Ship,
  MapPinned,
  Info,
} from "lucide-react";

import Navbar from "../components/navigation/Navbar";
import api from "../services/api";

import { packages as fallbackPackages } from "../data/packages";

import {
  departureCities,
  getDepartureCity,
  getTransportOptions,
  getTransportFare,
} from "../data/transport";

import "../styles/PackageDetails.css";

const transportIcons = {
  flight: Plane,
  train: Train,
  bus: Bus,
  cab: Car,
  ferry: Ship,
};

// NORMALIZE PACKAGE DATA

const normalizePackage = (item) => {
  const durations =
    Array.isArray(item.durations) && item.durations.length > 0
      ? item.durations.map((duration) => ({
          duration: Number(duration.duration),
          price: Number(duration.pricePerPerson),
        }))
      : (item.durationOptions || []).map((duration) => ({
          duration: Number(duration),
          price: Number(item.pricePerPerson?.[duration]),
        }));

  const validDurations = durations.filter(
    (duration) =>
      Number.isFinite(duration.duration) &&
      Number.isFinite(duration.price) &&
      duration.duration > 0 &&
      duration.price > 0
  );

  return {
    ...item,

    destination:
      item.destinationName ||
      item.destination?.name ||
      item.destination ||
      "",

    country: item.country || "",
    region: item.region || "",

    durationOptions: validDurations.map(
      (item) => item.duration
    ),

    pricePerPerson: Object.fromEntries(
      validDurations.map((item) => [
        item.duration,
        item.price,
      ])
    ),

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

function PackageDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();

  // STATIC FALLBACK PACKAGE

  const initialPackage = fallbackPackages.find(
    (item) => item.slug === slug
  );

  const [travelPackage, setTravelPackage] = useState(
    initialPackage ? normalizePackage(initialPackage) : null
  );

  const [loading, setLoading] = useState(!initialPackage);
  const [error, setError] = useState("");

  const [selectedDuration, setSelectedDuration] = useState(
    initialPackage
      ? normalizePackage(initialPackage).durationOptions[0] || 4
      : 4
  );

  const [travellers, setTravellers] = useState(1);
  const [travelDate, setTravelDate] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedTransport, setSelectedTransport] = useState("");
  const [showMessage, setShowMessage] = useState(false);

  // FETCH PACKAGE DETAILS
  // STATIC DATA DISPLAYS IMMEDIATELY.
  // API DATA UPDATES IT IN THE BACKGROUND.

  useEffect(() => {
    let active = true;

    const staticPackage = fallbackPackages.find(
      (item) => item.slug === slug
    );

    const fallback = staticPackage
      ? normalizePackage(staticPackage)
      : null;

    if (fallback) {
      setTravelPackage(fallback);
      setLoading(false);
      setError("");

      setSelectedDuration(
        fallback.durationOptions[0] || 4
      );
    } else {
      setTravelPackage(null);
      setLoading(true);
      setError("");
    }

    setTravellers(1);
    setTravelDate("");
    setSelectedCity("");
    setSelectedTransport("");
    setShowMessage(false);

    const fetchPackage = async () => {
      try {
        const response = await api.get(
          `/packages/slug/${encodeURIComponent(slug)}`
        );

        if (!active) return;

        const packageData = normalizePackage(response.data);

        if (
          !packageData.durationOptions.length ||
          !Object.keys(packageData.pricePerPerson).length
        ) {
          throw new Error("Invalid package data received.");
        }

        setTravelPackage(packageData);
        setError("");

        setSelectedDuration((current) =>
          packageData.durationOptions.includes(current)
            ? current
            : packageData.durationOptions[0]
        );
      } catch (err) {
        console.error(
          "Failed to fetch package details:",
          err
        );

        if (!active) return;

        // KEEP STATIC PACKAGE IF API IS UNAVAILABLE

        if (!fallback) {
          setError(
            err.response?.data?.message ||
              "Unable to load this travel package. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchPackage();

    return () => {
      active = false;
    };
  }, [slug]);

  // PACKAGE PRICE

  const pricePerPerson =
    travelPackage?.pricePerPerson?.[selectedDuration] || 0;

  // AVAILABLE TRANSPORT OPTIONS

  const availableTransport = useMemo(() => {
    if (!travelPackage) return [];

    return getTransportOptions(travelPackage);
  }, [travelPackage]);

  // SELECTED DEPARTURE CITY

  const departureCity = selectedCity
    ? getDepartureCity(selectedCity)
    : null;

  // TRANSPORT FARE

  const transportFare = useMemo(() => {
    if (
      !travelPackage ||
      !selectedCity ||
      !selectedTransport
    ) {
      return null;
    }

    return getTransportFare({
      packageSlug: travelPackage.slug,
      departureCity: selectedCity,
      transportMode: selectedTransport,
      travellers,
    });
  }, [
    travelPackage,
    selectedCity,
    selectedTransport,
    travellers,
  ]);

  const fareAvailable =
    transportFare?.amount !== null &&
    transportFare?.amount !== undefined;

  // TOTAL PRICE

  const totalPrice = useMemo(() => {
    if (!fareAvailable) return null;

    return (
      (pricePerPerson + transportFare.amount) *
      travellers
    );
  }, [
    pricePerPerson,
    transportFare,
    fareAvailable,
    travellers,
  ]);

  // PRICE FORMATTER

  const formattedPrice = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  // LOCAL DATE

  const getToday = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const today = getToday();

  // LOADING

  if (loading) {
    return (
      <>
        <Navbar />

        <div className="package-not-found">
          <h1>Loading Package...</h1>
          <p>Please wait while we load the travel details.</p>
        </div>
      </>
    );
  }

  // ERROR / NOT FOUND

  if (error || !travelPackage) {
    return (
      <>
        <Navbar />

        <div className="package-not-found">
          <h1>
            {error
              ? "Unable to Load Package"
              : "Package Not Found"}
          </h1>

          <p>
            {error ||
              "Sorry, we couldn't find the travel package you're looking for."}
          </p>

          <Link to="/packages" className="back-packages-btn">
            <ArrowLeft size={17} />
            Explore Packages
          </Link>
        </div>
      </>
    );
  }

  // CONTINUE TO BOOKING

  const handleContinue = () => {
    setShowMessage(true);

    if (!selectedCity) return;
    if (!selectedTransport) return;
    if (!travelDate) return;
    if (!fareAvailable) return;
    if (!departureCity) return;

    const bookingDetails = {
      package: {
        id: travelPackage.id,
        slug: travelPackage.slug,
        title: travelPackage.title,
        destination: travelPackage.destination,
        country: travelPackage.country,
        region: travelPackage.region,
        image: travelPackage.image,
      },

      duration: selectedDuration,

      travellers,

      travelDate,

      departureCity: {
        id: departureCity.id,
        name: departureCity.name,
        state: departureCity.state,
      },

      departureLocation:
        selectedTransport === "flight"
          ? departureCity.airport
          : selectedTransport === "train"
          ? departureCity.railwayStation
          : selectedTransport === "bus"
          ? `Bus terminal in ${departureCity.name}`
          : selectedTransport === "cab"
          ? `Pickup location in ${departureCity.name}`
          : `Ferry terminal near ${departureCity.name}`,

      transport: {
        mode: selectedTransport,
        name:
          availableTransport.find(
            (item) => item.id === selectedTransport
          )?.name || selectedTransport,
        farePerPerson: transportFare.amount,
        currency: transportFare.currency || "INR",
      },

      pricing: {
        packagePricePerPerson: pricePerPerson,
        transportFarePerPerson: transportFare.amount,
        travellers,
        totalEstimatedPrice: totalPrice,
        currency: "INR",
      },

      isDemoBooking: true,
    };

    navigate(`/booking/${travelPackage.slug}`, {
      state: { bookingDetails },
    });
  };

  const startingPrice = Math.min(
    ...Object.values(travelPackage.pricePerPerson)
  );

  return (
    <>
      <Navbar />

      <main className="package-details-page">

        {/* BREADCRUMB */}

        <div className="package-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/packages">Packages</Link>
          <span>/</span>
          <span>{travelPackage.title}</span>
        </div>

        {/* HERO */}

        <section
          className="package-details-hero"
          style={{
            backgroundImage: `url(${travelPackage.image})`,
          }}
        >
          <div className="package-details-overlay"></div>

          <div className="package-details-hero-content">
            <span className="package-details-tag">
              {travelPackage.tag}
            </span>

            <span className="package-location">
              <MapPin size={16} />
              {travelPackage.destination}, {travelPackage.country}
            </span>

            <h1>{travelPackage.title}</h1>

            <p>{travelPackage.description}</p>

            <div className="package-hero-meta">
              <span>
                <Clock size={17} />
                {travelPackage.durationOptions[0] || 0}+ Days
              </span>

              <span>
                <MapPin size={17} />
                {travelPackage.region}
              </span>

              <span>
                <Users size={17} />
                Flexible Group Size
              </span>
            </div>
          </div>
        </section>

        {/* MAIN CONTENT */}

        <section className="package-details-layout">

          <div className="package-main-content">

            {/* OVERVIEW */}

            <section className="package-info-section">
              <span className="section-eyebrow">
                DISCOVER YOUR JOURNEY
              </span>

              <h2>About This Experience</h2>

              <p>{travelPackage.description}</p>

              <p>
                Discover the beauty of {travelPackage.destination}
                with a thoughtfully designed travel experience.
                Explore memorable places, enjoy local experiences
                and create unforgettable travel memories.
              </p>
            </section>

            {/* HIGHLIGHTS */}

            <section className="package-info-section">
              <span className="section-eyebrow">
                THE EXPERIENCE
              </span>

              <h2>Package Highlights</h2>

              <div className="package-highlights-grid">
                {travelPackage.highlights.map(
                  (highlight, index) => (
                    <div
                      className="package-highlight-item"
                      key={index}
                    >
                      <span className="highlight-check">
                        <Check size={17} />
                      </span>

                      <span>{highlight}</span>
                    </div>
                  )
                )}
              </div>
            </section>

            {/* INCLUSIONS */}

            <section className="package-info-section">
              <span className="section-eyebrow">
                WHAT'S INCLUDED
              </span>

              <h2>Package Inclusions</h2>

              <div className="package-inclusion-grid">
                {travelPackage.inclusions.map(
                  (item, index) => (
                    <div
                      className="package-inclusion-item"
                      key={index}
                    >
                      <Check size={17} />
                      {item}
                    </div>
                  )
                )}
              </div>
            </section>

            {/* EXCLUSIONS */}

            <section className="package-info-section exclusions-section">
              <h2>Not Included</h2>

              <div className="package-inclusion-grid">
                {travelPackage.exclusions.map(
                  (item, index) => (
                    <div
                      className="package-exclusion-item"
                      key={index}
                    >
                      <span>×</span>
                      {item}
                    </div>
                  )
                )}
              </div>
            </section>

            {/* TRAVEL INFORMATION */}

            <section className="package-note">
              <ShieldCheck size={22} />

              <div>
                <h3>Travel with Confidence</h3>

                <p>
                  ROAMLY package details and prices are
                  illustrative demo estimates created for
                  this project. The displayed package price
                  covers the selected travel package.
                </p>

                <p>
                  Transportation is selected separately
                  based on your departure city and preferred
                  travel mode. The estimated transport fare
                  is added to the package price.
                </p>

                <p>
                  Final booking estimates depend on the
                  selected package, trip duration, number
                  of travellers and transportation option.
                  No live tickets are reserved through this
                  demo application.
                </p>
              </div>
            </section>

          </div>

          {/* BOOKING CARD */}

          <aside className="package-booking-card">

            <div className="booking-card-top">
              <span>STARTING FROM</span>

              <h2>{formattedPrice(startingPrice)}</h2>

              <p>per person</p>
            </div>

            <div className="booking-card-divider"></div>

            <h3>Customise Your Trip</h3>

            {/* DURATION */}

            <div className="booking-form-group">
              <label>
                <Clock size={16} />
                Trip Duration
              </label>

              <select
                value={selectedDuration}
                onChange={(event) => {
                  setSelectedDuration(Number(event.target.value));
                  setShowMessage(false);
                }}
              >
                {travelPackage.durationOptions.map((duration) => (
                  <option value={duration} key={duration}>
                    {duration} Days
                  </option>
                ))}
              </select>
            </div>

            {/* TRAVELLERS */}

            <div className="booking-form-group">
              <label>
                <Users size={16} />
                Travellers
              </label>

              <div className="traveller-counter">
                <button
                  type="button"
                  onClick={() =>
                    setTravellers((prev) => Math.max(1, prev - 1))
                  }
                  disabled={travellers <= 1}
                  aria-label="Remove traveller"
                >
                  <Minus size={16} />
                </button>

                <span>{travellers}</span>

                <button
                  type="button"
                  onClick={() =>
                    setTravellers((prev) => Math.min(10, prev + 1))
                  }
                  disabled={travellers >= 10}
                  aria-label="Add traveller"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* DEPARTURE CITY */}

            <div className="booking-form-group">
              <label>
                <MapPinned size={16} />
                Departure City
              </label>

              <select
                value={selectedCity}
                onChange={(event) => {
                  setSelectedCity(event.target.value);
                  setShowMessage(false);
                }}
              >
                <option value="">Select departure city</option>

                {departureCities.map((city) => (
                  <option value={city.id} key={city.id}>
                    {city.name}, {city.state}
                  </option>
                ))}
              </select>
            </div>

            {/* DEPARTURE LOCATION */}

            {departureCity && selectedTransport && (
              <div className="transport-location-info">
                <div className="transport-location-heading">
                  <MapPin size={17} />
                  <strong>Departure Location</strong>
                </div>

                <p>
                  {selectedTransport === "flight" &&
                    departureCity.airport}

                  {selectedTransport === "train" &&
                    departureCity.railwayStation}

                  {selectedTransport === "bus" &&
                    `Bus terminal in ${departureCity.name}`}

                  {selectedTransport === "cab" &&
                    `Pickup location in ${departureCity.name}`}

                  {selectedTransport === "ferry" &&
                    `Applicable ferry terminal near ${departureCity.name}`}
                </p>
              </div>
            )}

            {/* TRANSPORTATION */}

            <div className="booking-form-group">
              <label>
                <Plane size={16} />
                Choose Transportation
              </label>

              <div className="transport-options-grid">
                {availableTransport.map((transport) => {
                  const Icon = transportIcons[transport.id];

                  return (
                    <button
                      type="button"
                      key={transport.id}
                      className={`transport-option ${
                        selectedTransport === transport.id
                          ? "active"
                          : ""
                      }`}
                      onClick={() => {
                        setSelectedTransport(transport.id);
                        setShowMessage(false);
                      }}
                    >
                      {Icon && <Icon size={19} />}
                      <span>{transport.name}</span>
                    </button>
                  );
                })}
              </div>

              {availableTransport.length === 0 && (
                <p className="transport-help-text">
                  No transportation options are currently
                  configured for this package.
                </p>
              )}
            </div>

            {/* TRANSPORT FARE */}

            {selectedCity && selectedTransport && (
              <div className="transport-fare-info">
                <div className="transport-fare-heading">
                  <Info size={17} />
                  <strong>Transport Fare</strong>
                </div>

                {fareAvailable ? (
                  <div className="transport-fare-value">
                    {formattedPrice(transportFare.amount)}
                    <span>per person</span>
                  </div>
                ) : (
                  <p>
                    Fare estimate is unavailable for this route.
                  </p>
                )}
              </div>
            )}

            {/* TRAVEL DATE */}

            <div className="booking-form-group">
              <label>
                <CalendarDays size={16} />
                Preferred Travel Date
              </label>

              <input
                type="date"
                min={today}
                value={travelDate}
                onChange={(event) => {
                  setTravelDate(event.target.value);
                  setShowMessage(false);
                }}
              />
            </div>

            {/* PRICE SUMMARY */}

            <div className="booking-price-summary">
              <div>
                <span>Package price per person</span>
                <strong>{formattedPrice(pricePerPerson)}</strong>
              </div>

              <div>
                <span>Travellers</span>
                <strong>{travellers}</strong>
              </div>

              <div>
                <span>Transport fare per person</span>
                <strong>
                  {fareAvailable
                    ? formattedPrice(transportFare.amount)
                    : "Pending"}
                </strong>
              </div>

              <div className="booking-total">
                <span>Total Estimated Price</span>
                <strong>
                  {fareAvailable
                    ? formattedPrice(totalPrice)
                    : "Awaiting fare"}
                </strong>
              </div>
            </div>

            {/* CONTINUE */}

            <button
              type="button"
              className="continue-booking-btn"
              onClick={handleContinue}
            >
              Continue to Booking
              <ArrowRight size={18} />
            </button>

            {/* VALIDATION */}

            {showMessage && (
              <p className="booking-demo-message">
                {!selectedCity
                  ? "Please select your departure city."
                  : !selectedTransport
                  ? "Please select your preferred transportation."
                  : !travelDate
                  ? "Please select your preferred travel date."
                  : !fareAvailable
                  ? "Transport fare is not available for this route yet."
                  : "Your trip preferences are ready."}
              </p>
            )}

            <p className="booking-disclaimer">
              Demo pricing only. No payment will be collected
              at this stage.
            </p>

          </aside>

        </section>

        {/* BACK NAVIGATION */}

        <div className="package-details-back">
          <Link to="/packages">
            <ArrowLeft size={17} />
            Back to All Packages
          </Link>
        </div>

      </main>
    </>
  );
}

export default PackageDetails;
