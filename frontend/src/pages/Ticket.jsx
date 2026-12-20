import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  MapPin,
  Plane,
  Ticket as TicketIcon,
  Users,
  UserRound,
  CreditCard,
  XCircle,
  Ban,
  AlertCircle,
  Smartphone,
  Landmark,
  Receipt,
  Info,
} from "lucide-react";

import api from "../services/api";
import "./Ticket.css";

function formatDate(date) {
  if (!date) return "Not available";

  const value = String(date).includes("T")
    ? new Date(date)
    : new Date(`${date}T00:00:00`);

  return value.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(date) {
  if (!date) return "Not available";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatPrice(amount, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function getPaymentMethod(method) {
  switch (String(method || "").toUpperCase()) {
    case "DEMO_UPI":
      return {
        label: "UPI",
        icon: Smartphone,
      };

    case "DEMO_CARD":
      return {
        label: "Card",
        icon: CreditCard,
      };

    case "DEMO_NET_BANKING":
      return {
        label: "Net Banking",
        icon: Landmark,
      };

    default:
      return {
        label: "Not available",
        icon: CreditCard,
      };
  }
}

function PaymentInformation({ booking }) {
  const paymentStatus = String(
    booking.paymentStatus || ""
  ).toUpperCase();

  const refundStatus = String(
    booking.refundStatus || ""
  ).toUpperCase();

  const paymentMethod = getPaymentMethod(booking.paymentMethod);
  const PaymentIcon = paymentMethod.icon;

  const hasPayment =
    paymentStatus === "DEMO_SUCCESS" ||
    paymentStatus === "DEMO_REFUNDED";

  const hasRefund =
    refundStatus !== "" &&
    refundStatus !== "NOT_APPLICABLE";

  return (
    <section className="ticket-section ticket-payment-section">
      <div className="ticket-section-heading">
        <Receipt size={19} />
        <h3>Payment Information</h3>
      </div>

      <div className="ticket-payment-box">
        <div className="ticket-payment-row">
          <span>Payment Status</span>

          <strong
            className={
              paymentStatus === "DEMO_REFUNDED"
                ? "ticket-payment-refunded"
                : paymentStatus === "DEMO_SUCCESS"
                ? "ticket-payment-success"
                : ""
            }
          >
            {paymentStatus
              ? paymentStatus.replaceAll("_", " ")
              : "Not available"}
          </strong>
        </div>

        <div className="ticket-payment-row">
          <span>Payment Method</span>

          <strong>
            <PaymentIcon size={16} />
            {paymentMethod.label}
          </strong>
        </div>

        {booking.paymentReference && (
          <div className="ticket-payment-row">
            <span>Payment Reference</span>
            <strong className="ticket-payment-reference">
              {booking.paymentReference}
            </strong>
          </div>
        )}

        {booking.paidAt && (
          <div className="ticket-payment-row">
            <span>Paid On</span>
            <strong>{formatDateTime(booking.paidAt)}</strong>
          </div>
        )}
      </div>

      {hasPayment && (
        <div className="ticket-demo-note">
          <Info size={16} />
          <span>
            This is a simulated demo payment. No real money was charged.
          </span>
        </div>
      )}

      {booking.status === "REJECTED" ||
      booking.status === "CANCELLED" ? (
        <div className="ticket-refund-details">
          <div className="ticket-refund-heading">
            <CreditCard size={19} />
            <strong>Refund Information</strong>
          </div>

          {!hasPayment || !hasRefund ? (
            <p>
              No payment has been recorded for this booking.
              Therefore, no refund is applicable.
            </p>
          ) : (
            <>
              <div className="ticket-refund-row">
                <span>Refund Status</span>
                <strong>
                  {refundStatus.replaceAll("_", " ")}
                </strong>
              </div>

              {booking.refundAmount != null && (
                <div className="ticket-refund-row">
                  <span>Refund Amount</span>
                  <strong>
                    {formatPrice(
                      booking.refundAmount,
                      booking.currency
                    )}
                  </strong>
                </div>
              )}

              {booking.refundedAt && (
                <div className="ticket-refund-row">
                  <span>Refund Completed On</span>
                  <strong>
                    {formatDateTime(booking.refundedAt)}
                  </strong>
                </div>
              )}

              <p className="ticket-demo-refund-note">
                This is a simulated demo refund. No real money
                transaction took place.
              </p>
            </>
          )}
        </div>
      ) : null}
    </section>
  );
}

function Ticket() {
  const { bookingReference } = useParams();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/bookings/${bookingReference}`
        );

        setBooking(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load booking details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTicket();
  }, [bookingReference]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="ticket-state">
        <div className="ticket-loader" />
        <p>Preparing your travel ticket...</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="ticket-state">
        <AlertCircle size={42} />

        <h2>Ticket unavailable</h2>

        <p>
          {error || "Booking details could not be found."}
        </p>

        <Link to="/my-bookings" className="ticket-back-link">
          <ArrowLeft size={17} />
          Back to My Bookings
        </Link>
      </div>
    );
  }

  // Rejected booking
  if (booking.status === "REJECTED") {
    return (
      <div className="ticket-state ticket-cancellation-state">
        <div className="ticket-state-icon rejected">
          <XCircle size={38} />
        </div>

        <span className="ticket-state-eyebrow">
          BOOKING NOT APPROVED
        </span>

        <h2>We're sorry, your booking was rejected.</h2>

        <p>
          Unfortunately, ROAMLY could not approve your booking.
          We apologise for the inconvenience.
        </p>

        <div className="ticket-status-details">
          <div>
            <span>Booking Reference</span>
            <strong>{booking.bookingReference}</strong>
          </div>

          <div>
            <span>Package</span>
            <strong>{booking.packageTitle}</strong>
          </div>

          <div>
            <span>Reason</span>
            <strong>
              {booking.cancellationReason ||
                "No specific reason was provided."}
            </strong>
          </div>

          {booking.cancelledAt && (
            <div>
              <span>Reviewed On</span>
              <strong>{formatDateTime(booking.cancelledAt)}</strong>
            </div>
          )}
        </div>

        <PaymentInformation booking={booking} />

        <p className="ticket-apology-message">
          Thank you for considering ROAMLY. We sincerely apologise
          that we could not proceed with this booking.
        </p>

        <Link to="/my-bookings" className="ticket-back-link">
          <ArrowLeft size={17} />
          Back to My Bookings
        </Link>
      </div>
    );
  }

  // Cancelled booking
  if (booking.status === "CANCELLED") {
    return (
      <div className="ticket-state ticket-cancellation-state">
        <div className="ticket-state-icon cancelled">
          <Ban size={38} />
        </div>

        <span className="ticket-state-eyebrow">
          BOOKING CANCELLED
        </span>

        <h2>Your booking has been cancelled.</h2>

        <p>
          We're sorry that your travel plans could not proceed.
          We apologise for the inconvenience caused.
        </p>

        <div className="ticket-status-details">
          <div>
            <span>Booking Reference</span>
            <strong>{booking.bookingReference}</strong>
          </div>

          <div>
            <span>Package</span>
            <strong>{booking.packageTitle}</strong>
          </div>

          <div>
            <span>Cancellation Reason</span>
            <strong>
              {booking.cancellationReason ||
                "No specific reason was provided."}
            </strong>
          </div>

          {booking.cancelledAt && (
            <div>
              <span>Cancelled On</span>
              <strong>{formatDateTime(booking.cancelledAt)}</strong>
            </div>
          )}
        </div>

        <PaymentInformation booking={booking} />

        <p className="ticket-apology-message">
          We sincerely apologise for the inconvenience.
          Thank you for your understanding.
        </p>

        <Link to="/my-bookings" className="ticket-back-link">
          <ArrowLeft size={17} />
          Back to My Bookings
        </Link>
      </div>
    );
  }

  // Pending booking
  if (booking.status !== "CONFIRMED") {
    return (
      <div className="ticket-state">
        <Clock3 size={42} />

        <h2>Ticket not available yet</h2>

        <p>
          Your booking is currently awaiting confirmation.
          Your travel ticket will be available after ROAMLY
          confirms your booking.
        </p>

        <Link to="/my-bookings" className="ticket-back-link">
          <ArrowLeft size={17} />
          Back to My Bookings
        </Link>
      </div>
    );
  }

  // Confirmed booking: display the actual ticket
  const travellers = booking.travellerDetails || [];

  return (
    <main className="ticket-page">
      <div className="ticket-topbar no-print">
        <Link to="/my-bookings" className="ticket-back-link">
          <ArrowLeft size={17} />
          My Bookings
        </Link>

        <button
          type="button"
          className="ticket-download-button"
          onClick={handlePrint}
        >
          <Download size={17} />
          Print / Save PDF
        </button>
      </div>

      <section className="ticket-card">
        <div className="ticket-header">
          <div className="ticket-brand">
            <div className="ticket-brand-icon">
              <TicketIcon size={23} />
            </div>

            <div>
              <h1>ROAMLY</h1>
              <p>Explore More. Travel Better.</p>
            </div>
          </div>

          <div className="ticket-confirmed">
            <CheckCircle2 size={18} />
            <span>BOOKING CONFIRMED</span>
          </div>
        </div>

        <div className="ticket-banner">
          <div>
            <span className="ticket-eyebrow">
              YOUR TRAVEL CONFIRMATION
            </span>

            <h2>You're all set for your journey.</h2>

            <p>
              Your booking has been approved. Keep this
              confirmation for your trip.
            </p>
          </div>

          <div className="ticket-reference">
            <span>BOOKING REFERENCE</span>
            <strong>{booking.bookingReference}</strong>
          </div>
        </div>

        <div className="ticket-trip">
          <div className="ticket-trip-image">
            {booking.packageImage && (
              <img
                src={booking.packageImage}
                alt={booking.packageTitle}
              />
            )}
          </div>

          <div className="ticket-trip-content">
            <span className="ticket-section-label">
              CONFIRMED PACKAGE
            </span>

            <h2>{booking.packageTitle}</h2>

            <p className="ticket-destination">
              <MapPin size={17} />
              {booking.destination}, {booking.country}
            </p>

            <div className="ticket-trip-meta">
              <div>
                <CalendarDays size={17} />
                <span>{formatDate(booking.travelDate)}</span>
              </div>

              <div>
                <Clock3 size={17} />
                <span>{booking.duration} Days</span>
              </div>

              <div>
                <Users size={17} />
                <span>
                  {booking.travellers}{" "}
                  {booking.travellers === 1
                    ? "Traveller"
                    : "Travellers"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="ticket-divider">
          <span />
          <span className="ticket-divider-icon">
            <Plane size={17} />
          </span>
          <span />
        </div>

        <section className="ticket-section">
          <div className="ticket-section-heading">
            <UserRound size={19} />
            <h3>Traveller Information</h3>
          </div>

          <div className="ticket-travellers">
            {travellers.map((traveller, index) => (
              <div
                className="ticket-traveller"
                key={traveller.id || index}
              >
                <div className="ticket-traveller-heading">
                  <strong>
                    {traveller.fullName ||
                      `Traveller ${index + 1}`}
                  </strong>

                  <span>
                    {traveller.primaryTraveller
                      ? "Primary Traveller"
                      : "Additional Traveller"}
                  </span>
                </div>

                <div className="ticket-detail-grid">
                  <div>
                    <span>Age</span>
                    <strong>{traveller.age} years</strong>
                  </div>

                  <div>
                    <span>Category</span>
                    <strong>
                      {traveller.travellerType || "Adult"}
                    </strong>
                  </div>

                  <div>
                    <span>ID Proof</span>
                    <strong>
                      {traveller.idProofType || "Not provided"}
                    </strong>
                  </div>

                  <div>
                    <span>Email</span>
                    <strong>
                      {traveller.email || "Not provided"}
                    </strong>
                  </div>

                  <div>
                    <span>Phone</span>
                    <strong>
                      {traveller.phone || "Not provided"}
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="ticket-section">
          <div className="ticket-section-heading">
            <Plane size={19} />
            <h3>Departure & Transport</h3>
          </div>

          <div className="ticket-transport-box">
            <div className="ticket-transport-icon">
              <Plane size={23} />
            </div>

            <div className="ticket-transport-info">
              <span>TRANSPORT</span>
              <strong>
                {booking.transportName || "Not specified"}
              </strong>
              <p>
                {booking.transportMode
                  ? booking.transportMode.toUpperCase()
                  : "Not specified"}
              </p>
            </div>
          </div>

          <div className="ticket-detail-grid ticket-departure-grid">
            <div>
              <span>Departure City</span>
              <strong>
                {booking.departureCityName || "Not available"}
              </strong>
            </div>

            <div>
              <span>State</span>
              <strong>
                {booking.departureCityState || "Not available"}
              </strong>
            </div>

            <div>
              <span>Departure Location</span>
              <strong>
                {booking.departureLocation || "Not available"}
              </strong>
            </div>
          </div>
        </section>

        <PaymentInformation booking={booking} />

        <section className="ticket-section">
          <div className="ticket-section-heading">
            <CreditCard size={19} />
            <h3>Booking Price Summary</h3>
          </div>

          <div className="ticket-price-box">
            <div>
              <span>Package Price per Traveller</span>
              <strong>
                {formatPrice(
                  booking.packagePricePerPerson,
                  booking.currency
                )}
              </strong>
            </div>

            <div>
              <span>Transport Fare per Traveller</span>
              <strong>
                {formatPrice(
                  booking.transportFarePerPerson,
                  booking.currency
                )}
              </strong>
            </div>

            <div>
              <span>Number of Travellers</span>
              <strong>{booking.travellers}</strong>
            </div>

            <div className="ticket-total">
              <span>Total Estimated Price</span>
              <strong>
                {formatPrice(
                  booking.totalEstimatedPrice,
                  booking.currency
                )}
              </strong>
            </div>
          </div>
        </section>

        <footer className="ticket-footer">
          <div>
            <CheckCircle2 size={18} />
            <span>Confirmed by ROAMLY</span>
          </div>

          <p>
            Booking created on {formatDateTime(booking.createdAt)}
          </p>

          <small>
            This is a ROAMLY booking confirmation voucher.
            It is not an airline boarding pass or carrier-issued
            transport ticket.
          </small>
        </footer>
      </section>

      <div className="ticket-bottom-note no-print">
        <p>
          Keep your booking reference handy when contacting ROAMLY.
        </p>
      </div>
    </main>
  );
}

export default Ticket;
