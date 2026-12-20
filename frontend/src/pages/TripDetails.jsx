import { useLocation, useNavigate, useParams, Link } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  CalendarDays,
  Clock,
  Users,
  Plane,
  Train,
  Bus,
  Car,
  Ship,
  CheckCircle2,
  ShieldCheck,
  Luggage,
  CreditCard,
} from "lucide-react";

import Navbar from "../components/navigation/Navbar";
import "./TripDetails.css";

function TripDetails() {
  const { slug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const booking = location.state?.bookingDetails;

  const getTransportIcon = (mode) => {
    const icons = {
      flight: <Plane />,
      train: <Train />,
      bus: <Bus />,
      cab: <Car />,
      ferry: <Ship />,
    };

    return icons[mode?.toLowerCase()] || <Plane />;
  };

  if (!booking) {
    return (
      <div className="trip-empty-page">
        <div className="trip-empty-card">
          <Luggage size={42} />

          <h2>No trip information found</h2>

          <p>
            Please select a travel package and complete
            your trip selections before continuing.
          </p>

          <Link
            to={`/packages/${slug}`}
            className="trip-back-button"
          >
            Explore Package <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    );
  }

  // Correctly read nested package information
  const travelPackage = booking.package || {};
  const transport = booking.transport || {};
  const pricing = booking.pricing || {};
  const departureCity = booking.departureCity || {};

  const {
    title,
    destination,
    country,
    image,
  } = travelPackage;

  const formatDate = (date) => {
    if (!date) return "Not selected";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    );
  };

  const formatPrice = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: pricing.currency || "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const packagePrice = pricing.packagePricePerPerson || 0;
  const transportPrice = pricing.transportFarePerPerson || 0;
  const totalPrice = pricing.totalEstimatedPrice || 0;

  return (
    <div className="trip-details-page">
      <Navbar />

      <main className="trip-details-container">

        {/* HEADER */}

        <section className="trip-page-header">
          <button
            className="trip-back-link"
            onClick={() => navigate(`/packages/${slug}`)}
          >
            <ArrowLeft size={17} />
            Back to Package
          </button>

          <div className="trip-header-content">
            <div>
              <span className="trip-eyebrow">
                YOUR JOURNEY STARTS HERE
              </span>

              <h1>Review Your Trip</h1>

              <p>
                Review your selected package and journey details
                before continuing.
              </p>
            </div>

            <div className="trip-progress">
              <div className="trip-progress-step completed">
                <span><CheckCircle2 size={17} /></span>
                <small>Package</small>
              </div>

              <div className="trip-progress-line active" />

              <div className="trip-progress-step active">
                <span>02</span>
                <small>Trip Details</small>
              </div>

              <div className="trip-progress-line" />

              <div className="trip-progress-step">
                <span>03</span>
                <small>Travellers</small>
              </div>

              <div className="trip-progress-line" />

              <div className="trip-progress-step">
                <span>04</span>
                <small>Confirmation</small>
              </div>
            </div>
          </div>
        </section>

        {/* CONTENT */}

        <div className="trip-details-grid">

          <div className="trip-main-content">

            {/* PACKAGE */}

            <section className="trip-section-card">
              <div className="trip-section-heading">
                <div>
                  <span className="trip-section-label">
                    SELECTED PACKAGE
                  </span>

                  <h2>Your travel experience</h2>
                </div>

                <span className="trip-selected-badge">
                  <CheckCircle2 size={14} />
                  Selected
                </span>
              </div>

              <div className="trip-package-card">
                {image && (
                  <img
                    src={image}
                    alt={title || "Travel package"}
                    className="trip-package-image"
                  />
                )}

                <div className="trip-package-info">
                  <span className="trip-package-location">
                    <MapPin size={14} />
                    {destination}, {country}
                  </span>

                  <h3>{title}</h3>

                  <div className="trip-package-meta">
                    <span>
                      <Clock size={15} />
                      {booking.duration} Days
                    </span>

                    <span>
                      <Users size={15} />
                      {booking.travellers}{" "}
                      {booking.travellers === 1
                        ? "Traveller"
                        : "Travellers"}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* JOURNEY INFORMATION */}

            <section className="trip-section-card">
              <div className="trip-section-heading">
                <div>
                  <span className="trip-section-label">
                    JOURNEY INFORMATION
                  </span>

                  <h2>Your travel details</h2>
                </div>
              </div>

              <div className="trip-information-grid">

                <div className="trip-info-item">
                  <div className="trip-info-icon">
                    <CalendarDays />
                  </div>

                  <div>
                    <span>Travel Date</span>
                    <strong>
                      {formatDate(booking.travelDate)}
                    </strong>
                  </div>
                </div>

                <div className="trip-info-item">
                  <div className="trip-info-icon">
                    <MapPin />
                  </div>

                  <div>
                    <span>Departure City</span>
                    <strong>
                      {departureCity.name || "Not selected"}
                    </strong>
                  </div>
                </div>

                <div className="trip-info-item">
                  <div className="trip-info-icon">
                    {getTransportIcon(transport.mode)}
                  </div>

                  <div>
                    <span>Transport Mode</span>
                    <strong>
                      {transport.name || "Not selected"}
                    </strong>
                  </div>
                </div>

                <div className="trip-info-item">
                  <div className="trip-info-icon">
                    <Luggage />
                  </div>

                  <div>
                    <span>Departure Location</span>
                    <strong>
                      {booking.departureLocation || "Not specified"}
                    </strong>
                  </div>
                </div>

              </div>
            </section>

            {/* TRAVELLERS */}

            <section className="trip-section-card">
              <div className="trip-section-heading">
                <div>
                  <span className="trip-section-label">
                    TRAVELLER SUMMARY
                  </span>

                  <h2>People travelling</h2>
                </div>
              </div>

              <div className="trip-traveller-summary">
                <div className="trip-traveller-icon">
                  <Users size={22} />
                </div>

                <div>
                  <strong>
                    {booking.travellers}{" "}
                    {booking.travellers === 1
                      ? "Traveller"
                      : "Travellers"}
                  </strong>

                  <p>
                    Your package and transport pricing
                    is calculated for {booking.travellers}{" "}
                    {booking.travellers === 1
                      ? "person"
                      : "people"}.
                  </p>
                </div>
              </div>
            </section>

            {/* INFORMATION NOTE */}

            <div className="trip-information-note">
              <ShieldCheck size={21} />

              <div>
                <strong>Transparent travel pricing</strong>

                <p>
                  The displayed amount is an estimated demo price.
                  Final booking confirmation and availability
                  will be managed by ROAMLY.
                </p>
              </div>
            </div>

          </div>

          {/* PRICE SUMMARY */}

          <aside className="trip-price-sidebar">
            <div className="trip-price-card">

              <span className="trip-section-label">
                BOOKING SUMMARY
              </span>

              <h2>Price Breakdown</h2>

              <div className="trip-price-destination">
                <MapPin size={15} />
                {destination}, {country}
              </div>

              <div className="trip-price-divider" />

              <div className="trip-price-row">
                <div>
                  <strong>Package Price</strong>
                  <span>Per person</span>
                </div>

                <strong>{formatPrice(packagePrice)}</strong>
              </div>

              <div className="trip-price-row">
                <div>
                  <strong>Transport Fare</strong>
                  <span>Per person</span>
                </div>

                <strong>{formatPrice(transportPrice)}</strong>
              </div>

              <div className="trip-price-row">
                <div>
                  <strong>Travellers</strong>
                  <span>Number of people</span>
                </div>

                <strong>× {booking.travellers}</strong>
              </div>

              <div className="trip-price-divider" />

              <div className="trip-price-total">
                <div>
                  <span>Estimated Total</span>
                  <small>Including selected travellers</small>
                </div>

                <strong>{formatPrice(totalPrice)}</strong>
              </div>

              <button
                className="trip-continue-button"
                onClick={() => {
                  navigate(`/booking/${slug}/travellers`, {
                    state: { bookingDetails: booking },
                  });
                }}
              >
                Continue to Travellers
                <ArrowRight size={18} />
              </button>

              <div className="trip-secure-note">
                <ShieldCheck size={16} />
                <span>Secure booking experience</span>
              </div>

              <div className="trip-demo-note">
                <CreditCard size={17} />

                <p>
                  No payment is collected on this step.
                  This is an independent booking demo.
                </p>
              </div>

            </div>
          </aside>

        </div>
      </main>
    </div>
  );
}

export default TripDetails;