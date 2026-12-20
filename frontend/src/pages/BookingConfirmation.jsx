import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  CheckCircle2,
  MapPin,
  CalendarDays,
  Users,
  Clock,
  Plane,
  Train,
  Bus,
  Car,
  Download,
  Home,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  Smartphone,
  Landmark,
  Receipt,
} from "lucide-react";

import Navbar from "../components/navigation/Navbar";
import "./BookingConfirmation.css";

function BookingConfirmation() {
  const location = useLocation();
  const navigate = useNavigate();

  const booking = location.state?.bookingDetails;
  const travellers = location.state?.travellerDetails;
  const bookingResponse = location.state?.bookingResponse;

  if (!booking || !travellers || !bookingResponse?.bookingReference) {
    return (
      <div className="confirmation-error">
        <h2>Booking details not found</h2>

        <p>
          Your booking information is unavailable. Please check My Bookings
          before submitting another request.
        </p>

        <button onClick={() => navigate("/my-bookings", { replace: true })}>
          Go to My Bookings
        </button>
      </div>
    );
  }

  const travelPackage = booking.package || {};
  const pricing = booking.pricing || {};
  const transport = booking.transport || {};
  const departureCity = booking.departureCity || {};

  const bookingReference = bookingResponse.bookingReference;

  const bookingStatus = String(
    bookingResponse.status || "CONFIRMED"
  ).toUpperCase();

  const paymentStatus = String(
    bookingResponse.paymentStatus || "DEMO_SUCCESS"
  ).toUpperCase();

  const paymentMethod = bookingResponse.paymentMethod || "";

  const paymentReference = bookingResponse.paymentReference || "";

  const paidAt = bookingResponse.paidAt || null;

  const transportIcons = {
    flight: Plane,
    train: Train,
    bus: Bus,
    cab: Car,
  };

  const paymentIcons = {
    DEMO_UPI: Smartphone,
    DEMO_CARD: CreditCard,
    DEMO_NET_BANKING: Landmark,
  };

  const TransportIcon =
    transportIcons[String(transport.mode || "").toLowerCase()] || Plane;

  const PaymentIcon = paymentIcons[paymentMethod] || CreditCard;

  const paymentMethodLabels = {
    DEMO_UPI: "UPI",
    DEMO_CARD: "Credit / Debit Card",
    DEMO_NET_BANKING: "Net Banking",
  };

  const formatPrice = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 0,
    })}`;

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const primaryTraveller =
    travellers.primaryTraveller || travellers.primary || travellers;

  const additionalTravellers =
    travellers.additionalTravellers || travellers.additional || [];

  const travellerName = (person) =>
    `${person?.firstName || ""} ${person?.lastName || ""}`.trim();

  const statusConfig = {
    PENDING: {
      label: "Awaiting Admin Review",
      description:
        "Your booking request has been received and is waiting for admin review.",
      className: "pending",
    },

    CONFIRMED: {
      label: "Booking Confirmed",
      description:
        "Your demo payment was successful and your ROAMLY booking is confirmed.",
      className: "confirmed",
    },

    REJECTED: {
      label: "Booking Rejected",
      description:
        "This booking was rejected. Check your refund information in My Bookings.",
      className: "rejected",
    },

    CANCELLED: {
      label: "Booking Cancelled",
      description:
        "This booking has been cancelled. Check your refund information in My Bookings.",
      className: "rejected",
    },
  };

  const currentStatus =
    statusConfig[bookingStatus] || statusConfig.CONFIRMED;

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <Navbar />

      <main className="confirmation-page">
        <div className="confirmation-container">

          {/* BOOKING STATUS HEADER */}

          <section className="confirmation-success">
            <div className="confirmation-success-icon">
              <CheckCircle2 size={42} />
            </div>

            <span className="confirmation-eyebrow">
              {paymentStatus === "DEMO_SUCCESS"
                ? "PAYMENT SUCCESSFUL"
                : "BOOKING DETAILS"}
            </span>

            <h1>
              {bookingStatus === "CONFIRMED"
                ? "Your trip is confirmed!"
                : bookingStatus === "REJECTED"
                ? "Booking rejected"
                : bookingStatus === "CANCELLED"
                ? "Booking cancelled"
                : "Your trip is taking shape!"}
            </h1>

            <p>
              {bookingStatus === "CONFIRMED"
                ? "Your demo payment was completed successfully. Your ROAMLY booking is confirmed."
                : currentStatus.description}
            </p>

            <div className="confirmation-reference">
              <span>Booking Reference</span>
              <strong>{bookingReference}</strong>
            </div>

            <div className={`confirmation-status ${currentStatus.className}`}>
              <CheckCircle2 size={17} />
              {currentStatus.label}
            </div>

            <p className="confirmation-status-description">
              {currentStatus.description}
            </p>
          </section>

          {/* BOOKING CONTENT */}

          <div className="confirmation-layout">

            <section className="confirmation-main">

              {/* PACKAGE CARD */}

              <div className="confirmation-card">

                <div className="confirmation-card-heading">
                  <h2>Trip Overview</h2>

                  <span
                    className={`confirmation-status ${currentStatus.className}`}
                  >
                    {bookingStatus}
                  </span>
                </div>

                <div className="confirmation-package">

                  <img
                    src={travelPackage.image}
                    alt={travelPackage.title || "Travel package"}
                  />

                  <div>
                    <span className="confirmation-label">
                      YOUR SELECTED PACKAGE
                    </span>

                    <h3>{travelPackage.title}</h3>

                    <p>
                      <MapPin size={15} />
                      {travelPackage.destination},{" "}
                      {travelPackage.country}
                    </p>
                  </div>

                </div>

                <div className="confirmation-trip-grid">

                  <div className="confirmation-detail">
                    <CalendarDays size={19} />

                    <div>
                      <span>Travel Date</span>
                      <strong>{formatDate(booking.travelDate)}</strong>
                    </div>
                  </div>

                  <div className="confirmation-detail">
                    <Clock size={19} />

                    <div>
                      <span>Duration</span>
                      <strong>{booking.duration} Days</strong>
                    </div>
                  </div>

                  <div className="confirmation-detail">
                    <Users size={19} />

                    <div>
                      <span>Travellers</span>
                      <strong>{booking.travellers} People</strong>
                    </div>
                  </div>

                  <div className="confirmation-detail">
                    <TransportIcon size={19} />

                    <div>
                      <span>Transport</span>
                      <strong>{transport.name || "Not specified"}</strong>
                    </div>
                  </div>

                  <div className="confirmation-detail">
                    <MapPin size={19} />

                    <div>
                      <span>Departure City</span>
                      <strong>{departureCity.name || "Not specified"}</strong>
                    </div>
                  </div>

                  <div className="confirmation-detail">
                    <MapPin size={19} />

                    <div>
                      <span>Departure Location</span>
                      <strong>
                        {booking.departureLocation || "Not specified"}
                      </strong>
                    </div>
                  </div>

                </div>
              </div>

              {/* PAYMENT INFORMATION */}

              <div className="confirmation-card">

                <div className="confirmation-card-heading">
                  <h2>Payment Information</h2>
                  <Receipt size={21} />
                </div>

                <div className="confirmation-payment-status">
                  <div className="confirmation-payment-icon">
                    <CheckCircle2 size={22} />
                  </div>

                  <div>
                    <strong>
                      {paymentStatus === "DEMO_SUCCESS"
                        ? "Demo Payment Successful"
                        : paymentStatus.replaceAll("_", " ")}
                    </strong>

                    <span>
                      {paymentStatus === "DEMO_SUCCESS"
                        ? "Your simulated payment was completed successfully."
                        : "Payment information for this booking."}
                    </span>
                  </div>
                </div>

                <div className="confirmation-payment-details">

                  <div className="confirmation-payment-row">
                    <span>Payment Method</span>

                    <strong>
                      <PaymentIcon size={16} />
                      {paymentMethodLabels[paymentMethod] ||
                        paymentMethod ||
                        "Not available"}
                    </strong>
                  </div>

                  <div className="confirmation-payment-row">
                    <span>Payment Status</span>

                    <strong className="confirmation-payment-success">
                      {paymentStatus.replaceAll("_", " ")}
                    </strong>
                  </div>

                  <div className="confirmation-payment-row">
                    <span>Payment Reference</span>

                    <strong className="confirmation-payment-reference">
                      {paymentReference || "Not available"}
                    </strong>
                  </div>

                  <div className="confirmation-payment-row">
                    <span>Payment Date</span>

                    <strong>{formatDateTime(paidAt)}</strong>
                  </div>

                </div>

                <div className="confirmation-demo-note">
                  <ShieldCheck size={18} />

                  <p>
                    This is a simulated payment for the ROAMLY academic
                    project. No real money was charged or transferred.
                  </p>
                </div>

              </div>

              {/* TRAVELLER DETAILS */}

              <div className="confirmation-card">

                <div className="confirmation-card-heading">
                  <h2>Traveller Information</h2>
                  <Users size={21} />
                </div>

                <div className="confirmation-traveller">

                  <span className="confirmation-label">
                    PRIMARY TRAVELLER
                  </span>

                  <h3>
                    {travellerName(primaryTraveller) || "Traveller"}
                  </h3>

                  <p>
                    {primaryTraveller.email || "Email not provided"}
                  </p>

                  <p>
                    {primaryTraveller.phone || "Phone not provided"}
                  </p>

                  <p>
                    Age:{" "}
                    {primaryTraveller.age !== undefined &&
                    primaryTraveller.age !== ""
                      ? `${primaryTraveller.age} years`
                      : "Not provided"}
                  </p>

                  <p>
                    ID Proof:{" "}
                    {primaryTraveller.idProofType || "Not provided"}
                  </p>

                </div>

                {additionalTravellers.length > 0 && (
                  <div className="confirmation-additional">

                    <span className="confirmation-label">
                      ADDITIONAL TRAVELLERS
                    </span>

                    {additionalTravellers.map((person, index) => (
                      <div
                        className="confirmation-additional-person"
                        key={index}
                      >
                        <div>
                          <strong>
                            {travellerName(person) ||
                              `Traveller ${index + 2}`}
                          </strong>

                          <span>
                            {person.category ||
                              (Number(person.age) < 18 ? "Child" : "Adult")}
                          </span>

                          <span>
                            ID Proof: {person.idProofType || "Not provided"}
                          </span>
                        </div>

                        <span>
                          {person.age !== undefined && person.age !== ""
                            ? `${person.age} years`
                            : "Age not provided"}
                        </span>
                      </div>
                    ))}

                  </div>
                )}

              </div>

              {/* NEXT STEPS */}

              <div className="confirmation-next-steps">
                <ShieldCheck size={22} />

                <div>
                  <h3>What happens next?</h3>

                  <p>
                    Your booking is confirmed. You can view your booking
                    reference, payment details and trip information anytime
                    from your My Bookings page.
                  </p>
                </div>
              </div>

            </section>

            {/* PRICE SUMMARY */}

            <aside className="confirmation-sidebar">

              <div className="confirmation-price-card">

                <h2>Booking Summary</h2>

                <div className="confirmation-price-row">
                  <span>Package Price / Person</span>

                  <strong>
                    {formatPrice(pricing.packagePricePerPerson)}
                  </strong>
                </div>

                <div className="confirmation-price-row">
                  <span>Transport / Person</span>

                  <strong>
                    {formatPrice(pricing.transportFarePerPerson)}
                  </strong>
                </div>

                <div className="confirmation-price-row">
                  <span>Number of Travellers</span>

                  <strong>
                    {pricing.travellers || booking.travellers}
                  </strong>
                </div>

                <div className="confirmation-price-divider" />

                <div className="confirmation-total">
                  <span>Total Amount</span>

                  <strong>
                    {formatPrice(
                      bookingResponse.totalEstimatedPrice ??
                      pricing.totalEstimatedPrice
                    )}
                  </strong>
                </div>

                <p className="confirmation-price-note">
                  This amount represents a simulated demo payment.
                  No real money has been collected.
                </p>

                <button
                  className="confirmation-print-button"
                  onClick={handlePrint}
                >
                  <Download size={17} />
                  Print Booking Summary
                </button>

                <Link
                  to="/my-bookings"
                  className="confirmation-home-button"
                >
                  <Users size={17} />
                  View My Bookings
                </Link>

                <Link
                  to="/"
                  className="confirmation-home-button"
                >
                  <Home size={17} />
                  Back to Home
                </Link>

              </div>

            </aside>

          </div>

          <div className="confirmation-footer">

            <p>
              Thank you for travelling with ROAMLY.
            </p>

            <Link to="/packages">
              Explore More Trips
              <ArrowRight size={16} />
            </Link>

          </div>

        </div>
      </main>
    </>
  );
}

export default BookingConfirmation;
