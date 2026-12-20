import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  CalendarDays,
  Users,
  MapPin,
  CheckCircle2,
  XCircle,
  Clock3,
  RefreshCw,
  Plane,
  ArrowRight,
  Ticket,
  Ban,
  AlertCircle,
  Info,
  CreditCard,
  Smartphone,
  Landmark,
  Receipt,
} from "lucide-react";

import Navbar from "../components/navigation/Navbar";
import api from "../services/api";

import "./MyBookings.css";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/bookings/my-bookings");

      setBookings(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Failed to fetch bookings:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your bookings. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const formatPrice = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 0,
    })}`;

  const formatDate = (date) => {
    if (!date) return "Date not available";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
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

  const getStatusConfig = (status) => {
    switch (String(status || "").toUpperCase()) {
      case "CONFIRMED":
        return {
          label: "Confirmed",
          className: "confirmed",
          icon: CheckCircle2,
          description: "Your booking has been approved.",
        };

      case "REJECTED":
        return {
          label: "Rejected",
          className: "rejected",
          icon: XCircle,
          description: "Your booking request was not approved.",
        };

      case "CANCELLED":
        return {
          label: "Cancelled",
          className: "cancelled",
          icon: Ban,
          description: "Your confirmed booking has been cancelled.",
        };

      default:
        return {
          label: "Pending",
          className: "pending",
          icon: Clock3,
          description: "Waiting for admin review.",
        };
    }
  };

  const getPaymentMethod = (method) => {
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
  };

  const getPaymentStatusLabel = (status) => {
    switch (String(status || "").toUpperCase()) {
      case "DEMO_SUCCESS":
        return "Payment Successful";

      case "DEMO_REFUNDED":
        return "Payment Refunded";

      case "DEMO_FAILED":
        return "Payment Failed";

      case "NOT_PAID":
        return "Not Paid";

      default:
        return status
          ? String(status).replaceAll("_", " ")
          : "Not available";
    }
  };

  const pendingCount = bookings.filter(
    (booking) => String(booking.status).toUpperCase() === "PENDING"
  ).length;

  const confirmedCount = bookings.filter(
    (booking) => String(booking.status).toUpperCase() === "CONFIRMED"
  ).length;

  const rejectedCount = bookings.filter(
    (booking) => String(booking.status).toUpperCase() === "REJECTED"
  ).length;

  const cancelledCount = bookings.filter(
    (booking) => String(booking.status).toUpperCase() === "CANCELLED"
  ).length;

  return (
    <>
      <Navbar />

      <main className="my-bookings-page">
        <div className="my-bookings-container">
          <section className="my-bookings-header">
            <div>
              <span className="my-bookings-eyebrow">
                YOUR TRAVEL JOURNEY
              </span>

              <h1>My Bookings</h1>

              <p>
                Keep track of your trips and booking confirmations
                in one place.
              </p>
            </div>

            <button
              className="my-bookings-refresh"
              onClick={fetchBookings}
              disabled={loading}
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </section>

          {!loading && !error && (
            <section className="my-bookings-stats">
              <div className="my-booking-stat">
                <div className="my-booking-stat-icon total">
                  <Ticket size={21} />
                </div>

                <div>
                  <span>Total Bookings</span>
                  <strong>{bookings.length}</strong>
                </div>
              </div>

              <div className="my-booking-stat">
                <div className="my-booking-stat-icon pending">
                  <Clock3 size={21} />
                </div>

                <div>
                  <span>Pending</span>
                  <strong>{pendingCount}</strong>
                </div>
              </div>

              <div className="my-booking-stat">
                <div className="my-booking-stat-icon confirmed">
                  <CheckCircle2 size={21} />
                </div>

                <div>
                  <span>Confirmed</span>
                  <strong>{confirmedCount}</strong>
                </div>
              </div>

              <div className="my-booking-stat">
                <div className="my-booking-stat-icon rejected">
                  <XCircle size={21} />
                </div>

                <div>
                  <span>Rejected</span>
                  <strong>{rejectedCount}</strong>
                </div>
              </div>

              <div className="my-booking-stat">
                <div className="my-booking-stat-icon cancelled">
                  <Ban size={21} />
                </div>

                <div>
                  <span>Cancelled</span>
                  <strong>{cancelledCount}</strong>
                </div>
              </div>
            </section>
          )}

          {loading && (
            <div className="my-bookings-message">
              <RefreshCw size={30} className="my-bookings-spinner" />
              <h3>Loading your bookings...</h3>
              <p>Please wait while we retrieve your travel details.</p>
            </div>
          )}

          {!loading && error && (
            <div className="my-bookings-message error">
              <XCircle size={34} />

              <h3>Something went wrong</h3>

              <p>{error}</p>

              <button onClick={fetchBookings}>
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && bookings.length === 0 && (
            <div className="my-bookings-message empty">
              <div className="my-bookings-empty-icon">
                <Plane size={34} />
              </div>

              <h2>No bookings yet</h2>

              <p>
                Your next adventure is waiting. Explore our travel
                packages and start planning your trip.
              </p>

              <Link to="/packages" className="my-bookings-explore">
                Explore Packages
                <ArrowRight size={17} />
              </Link>
            </div>
          )}

          {!loading && !error && bookings.length > 0 && (
            <section className="my-bookings-list">
              <div className="my-bookings-list-heading">
                <div>
                  <h2>Your Trips</h2>
                  <p>
                    {bookings.length} booking
                    {bookings.length !== 1 ? "s" : ""} found
                  </p>
                </div>
              </div>

              {bookings.map((booking) => {
                const status = getStatusConfig(booking.status);
                const StatusIcon = status.icon;

                const bookingStatus = String(
                  booking.status || ""
                ).toUpperCase();

                const paymentStatus = String(
                  booking.paymentStatus || ""
                ).toUpperCase();

                const refundStatus = String(
                  booking.refundStatus || ""
                ).toUpperCase();

                const isConfirmed = bookingStatus === "CONFIRMED";
                const isRejected = bookingStatus === "REJECTED";
                const isCancelled = bookingStatus === "CANCELLED";

                const isRejectedOrCancelled =
                  isRejected || isCancelled;

                const paymentMethod = getPaymentMethod(
                  booking.paymentMethod
                );

                const PaymentIcon = paymentMethod.icon;

                const hasPayment =
                  paymentStatus === "DEMO_SUCCESS" ||
                  paymentStatus === "DEMO_REFUNDED";

                const hasRefund =
                  refundStatus !== "" &&
                  refundStatus !== "NOT_APPLICABLE";

                return (
                  <article
                    className="my-booking-card"
                    key={booking.id || booking.bookingReference}
                  >
                    <div className="my-booking-card-top">
                      <div className="my-booking-reference">
                        <span>BOOKING REFERENCE</span>
                        <strong>{booking.bookingReference}</strong>
                      </div>

                      <span
                        className={`my-booking-status ${status.className}`}
                      >
                        <StatusIcon size={16} />
                        {status.label}
                      </span>
                    </div>

                    <div className="my-booking-card-content">
                      <div className="my-booking-destination">
                        <div className="my-booking-destination-icon">
                          <MapPin size={22} />
                        </div>

                        <div>
                          <span>YOUR SELECTED PACKAGE</span>

                          <h3>{booking.packageTitle}</h3>

                          <p>{booking.destination}</p>
                        </div>
                      </div>

                      <div className="my-booking-details">
                        <div className="my-booking-detail">
                          <CalendarDays size={18} />

                          <div>
                            <span>Travel Date</span>
                            <strong>
                              {formatDate(booking.travelDate)}
                            </strong>
                          </div>
                        </div>

                        <div className="my-booking-detail">
                          <Users size={18} />

                          <div>
                            <span>Travellers</span>
                            <strong>{booking.travellers} People</strong>
                          </div>
                        </div>

                        <div className="my-booking-detail">
                          <Ticket size={18} />

                          <div>
                            <span>Booking Date</span>
                            <strong>
                              {booking.createdAt
                                ? new Date(
                                    booking.createdAt
                                  ).toLocaleDateString("en-IN")
                                : "Not available"}
                            </strong>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="my-booking-card-bottom">
                      <div className="my-booking-status-description">
                        <StatusIcon size={17} />
                        <span>{status.description}</span>
                      </div>

                      <div className="my-booking-price">
                        <span>Estimated Total</span>
                        <strong>
                          {formatPrice(booking.totalEstimatedPrice)}
                        </strong>
                      </div>
                    </div>

                    {/* PAYMENT INFORMATION */}
                    <div className="my-booking-payment-info">
                      <div className="my-booking-payment-heading">
                        <Receipt size={19} />
                        <h3>Payment Information</h3>
                      </div>

                      <div className="my-booking-payment-grid">
                        <div className="my-booking-payment-item">
                          <span>Payment Status</span>

                          <strong
                            className={
                              paymentStatus === "DEMO_REFUNDED"
                                ? "refunded"
                                : paymentStatus === "DEMO_SUCCESS"
                                ? "payment-success"
                                : "payment-neutral"
                            }
                          >
                            {getPaymentStatusLabel(
                              booking.paymentStatus
                            )}
                          </strong>
                        </div>

                        <div className="my-booking-payment-item">
                          <span>Payment Method</span>

                          <strong>
                            <PaymentIcon size={15} />
                            {paymentMethod.label}
                          </strong>
                        </div>

                        {booking.paymentReference && (
                          <div className="my-booking-payment-item">
                            <span>Payment Reference</span>
                            <strong className="payment-reference">
                              {booking.paymentReference}
                            </strong>
                          </div>
                        )}

                        {booking.paidAt && (
                          <div className="my-booking-payment-item">
                            <span>Paid On</span>
                            <strong>
                              {formatDateTime(booking.paidAt)}
                            </strong>
                          </div>
                        )}
                      </div>

                      {hasPayment && (
                        <div className="my-booking-demo-note">
                          Demo payment only. No real money was charged.
                        </div>
                      )}
                    </div>

                    {/* REJECTION / CANCELLATION DETAILS */}
                    {isRejectedOrCancelled && (
                      <div
                        className={`my-booking-cancellation-notice ${
                          isCancelled ? "cancelled" : "rejected"
                        }`}
                      >
                        <div className="my-booking-cancellation-heading">
                          <AlertCircle size={20} />

                          <h3>
                            {isCancelled
                              ? "We’re sorry, your booking has been cancelled."
                              : "We’re sorry, your booking request could not be approved."}
                          </h3>
                        </div>

                        <p>
                          {isCancelled
                            ? "We apologise for the inconvenience caused. Please find the cancellation details below."
                            : "We apologise that we are unable to proceed with your travel request. Please find the reason below."}
                        </p>

                        {booking.cancellationReason && (
                          <div className="my-booking-cancellation-reason">
                            <span>
                              {isCancelled
                                ? "CANCELLATION REASON"
                                : "REJECTION REASON"}
                            </span>

                            <strong>
                              {booking.cancellationReason}
                            </strong>
                          </div>
                        )}

                        {booking.cancelledAt && (
                          <div className="my-booking-cancelled-date">
                            <CalendarDays size={15} />

                            <span>
                              {isCancelled
                                ? "Cancelled on"
                                : "Reviewed on"}{" "}
                              {formatDateTime(booking.cancelledAt)}
                            </span>
                          </div>
                        )}

                        {/* REFUND INFORMATION */}
                        <div className="my-booking-refund-info">
                          <div className="my-booking-refund-heading">
                            <Info size={17} />
                            <strong>Refund Information</strong>
                          </div>

                          {!hasPayment ||
                          refundStatus === "NOT_APPLICABLE" ? (
                            <p>
                              No payment has been recorded for this
                              booking. Therefore, no refund is applicable.
                            </p>
                          ) : (
                            <>
                              <p>
                                Refund Status:{" "}
                                <strong>
                                  {refundStatus.replaceAll("_", " ")}
                                </strong>
                              </p>

                              {booking.refundAmount != null && (
                                <p>
                                  Refund Amount:{" "}
                                  <strong>
                                    {formatPrice(booking.refundAmount)}
                                  </strong>
                                </p>
                              )}

                              {booking.refundedAt && (
                                <p>
                                  Refund Completed On:{" "}
                                  <strong>
                                    {formatDateTime(booking.refundedAt)}
                                  </strong>
                                </p>
                              )}

                              <p className="my-booking-demo-note">
                                This is a simulated demo refund. No real
                                money transaction took place.
                              </p>
                            </>
                          )}
                        </div>

                        <div className="my-booking-apology-footer">
                          Thank you for your understanding. We hope to
                          welcome you on another ROAMLY journey.
                        </div>
                      </div>
                    )}

                    {isConfirmed && (
                      <div className="my-booking-ticket-action">
                        <div className="my-booking-confirmed-note">
                          <CheckCircle2 size={17} />
                          Your trip is confirmed by ROAMLY.
                        </div>

                        <Link
                          to={`/ticket/${booking.bookingReference}`}
                          className="my-booking-ticket-button"
                        >
                          <Ticket size={17} />
                          View Ticket
                          <ArrowRight size={16} />
                        </Link>
                      </div>
                    )}
                  </article>
                );
              })}
            </section>
          )}

          {!loading && !error && bookings.length > 0 && (
            <div className="my-bookings-footer">
              <p>Looking for your next adventure?</p>

              <Link to="/packages">
                Explore More Packages
                <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

export default MyBookings;
