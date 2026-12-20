import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Users,
  Search,
  RefreshCw,
  Eye,
  X,
  MapPin,
  Plane,
  Mail,
  Phone,
  Clock3,
  CheckCircle2,
  XCircle,
  UserRound,
  Ban,
  AlertCircle,
  CreditCard,
  Smartphone,
  Landmark,
  Receipt,
  Info,
} from "lucide-react";

import api from "../services/api";
import "./AdminBookings.css";

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const statusLabel = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
};

const paymentMethodLabels = {
  DEMO_UPI: "Demo UPI",
  DEMO_CARD: "Demo Card",
  DEMO_NET_BANKING: "Demo Net Banking",
};

const paymentStatusLabels = {
  DEMO_SUCCESS: "Successful",
  DEMO_REFUNDED: "Refunded",
  DEMO_FAILED: "Failed",
  NOT_PAID: "Not Paid",
};

const refundStatusLabels = {
  NOT_APPLICABLE: "Not Applicable",
  PENDING: "Pending",
  COMPLETED: "Completed",
  FAILED: "Failed",
};

const getPaymentMethodIcon = (method) => {
  if (method === "DEMO_UPI") return Smartphone;
  if (method === "DEMO_NET_BANKING") return Landmark;
  return CreditCard;
};

const reasonOptions = [
  "Package unavailable",
  "Travel arrangements unavailable",
  "Operational issues",
  "Unexpected circumstances",
  "Other",
];

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [updatingReference, setUpdatingReference] = useState("");

  const [pendingAction, setPendingAction] = useState("");
  const [reason, setReason] = useState("");
  const [customReason, setCustomReason] = useState("");

  const fetchBookings = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      else setRefreshing(true);

      setError("");

      const response = await api.get("/admin/bookings");

      setBookings(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load bookings. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const matchesStatus =
        filter === "ALL" || booking.status === filter;

      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        [
          booking.bookingReference,
          booking.packageTitle,
          booking.destination,
          booking.country,
          booking.customerName,
          booking.customerEmail,
          booking.customerPhone,
          booking.paymentReference,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(searchText)
          );

      return matchesStatus && matchesSearch;
    });
  }, [bookings, filter, search]);

  const counts = useMemo(
    () => ({
      ALL: bookings.length,
      PENDING: bookings.filter((b) => b.status === "PENDING").length,
      CONFIRMED: bookings.filter((b) => b.status === "CONFIRMED").length,
      REJECTED: bookings.filter((b) => b.status === "REJECTED").length,
      CANCELLED: bookings.filter((b) => b.status === "CANCELLED").length,
    }),
    [bookings]
  );

  const startStatusUpdate = (status) => {
    setPendingAction(status);
    setReason("");
    setCustomReason("");
  };

  const cancelStatusUpdate = () => {
    setPendingAction("");
    setReason("");
    setCustomReason("");
  };

  const updateBookingStatus = async () => {
    if (!selectedBooking || !pendingAction) return;

    const finalReason =
      reason === "Other" ? customReason.trim() : reason.trim();

    if (pendingAction !== "CONFIRMED" && !finalReason) {
      window.alert("Please select or enter a reason.");
      return;
    }

    const actionLabel =
      pendingAction === "CONFIRMED"
        ? "confirm"
        : pendingAction === "REJECTED"
          ? "reject"
          : "cancel";

    const confirmed = window.confirm(
      `Are you sure you want to ${actionLabel} booking ${selectedBooking.bookingReference}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingReference(selectedBooking.bookingReference);

      await api.patch(
        `/admin/bookings/${selectedBooking.bookingReference}/status`,
        {
          status: pendingAction,
          reason:
            pendingAction === "CONFIRMED" ? null : finalReason,
        }
      );

      setPendingAction("");
      setReason("");
      setCustomReason("");
      setSelectedBooking(null);

      await fetchBookings(false);
    } catch (err) {
      window.alert(
        err.response?.data?.message ||
          "Unable to update booking status."
      );
    } finally {
      setUpdatingReference("");
    }
  };

  const closeDetails = () => {
    if (updatingReference) return;

    setSelectedBooking(null);
    cancelStatusUpdate();
  };

  return (
    <section className="admin-bookings-page">
      <div className="admin-bookings-header">
        <div>
          <span className="admin-page-eyebrow">
            BOOKING MANAGEMENT
          </span>
          <h1>Bookings</h1>
          <p>Manage customer reservations and travel requests.</p>
        </div>

        <button
          type="button"
          className="admin-bookings-refresh"
          onClick={() => fetchBookings(false)}
          disabled={refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "admin-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="admin-booking-stats">
        <div className="admin-booking-stat-card">
          <div className="admin-booking-stat-icon">
            <CalendarDays size={21} />
          </div>
          <div>
            <span>Total Bookings</span>
            <strong>{counts.ALL}</strong>
          </div>
        </div>

        <div className="admin-booking-stat-card">
          <div className="admin-booking-stat-icon pending-icon">
            <Clock3 size={21} />
          </div>
          <div>
            <span>Pending</span>
            <strong>{counts.PENDING}</strong>
          </div>
        </div>

        <div className="admin-booking-stat-card">
          <div className="admin-booking-stat-icon confirmed-icon">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Confirmed</span>
            <strong>{counts.CONFIRMED}</strong>
          </div>
        </div>

        <div className="admin-booking-stat-card">
          <div className="admin-booking-stat-icon rejected-icon">
            <XCircle size={21} />
          </div>
          <div>
            <span>Rejected</span>
            <strong>{counts.REJECTED}</strong>
          </div>
        </div>

        <div className="admin-booking-stat-card">
          <div className="admin-booking-stat-icon rejected-icon">
            <Ban size={21} />
          </div>
          <div>
            <span>Cancelled</span>
            <strong>{counts.CANCELLED}</strong>
          </div>
        </div>
      </div>

      <div className="admin-bookings-panel">
        <div className="admin-bookings-toolbar">
          <div>
            <h2>All Reservations</h2>
            <p>Review and manage customer bookings.</p>
          </div>

          <div className="admin-bookings-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search bookings or customers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="admin-booking-filters">
          {[
            ["ALL", "All"],
            ["PENDING", "Pending"],
            ["CONFIRMED", "Confirmed"],
            ["REJECTED", "Rejected"],
            ["CANCELLED", "Cancelled"],
          ].map(([value, label]) => (
            <button
              type="button"
              key={value}
              className={filter === value ? "active" : ""}
              onClick={() => setFilter(value)}
            >
              {label}
              <span>{counts[value]}</span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="admin-bookings-message">
            <RefreshCw size={25} className="admin-spin" />
            <p>Loading bookings...</p>
          </div>
        ) : error ? (
          <div className="admin-bookings-message error">
            <p>{error}</p>
            <button onClick={() => fetchBookings()}>
              Try Again
            </button>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="admin-bookings-message">
            <CalendarDays size={30} />
            <h3>No bookings found</h3>
            <p>
              {search
                ? "Try changing your search."
                : "There are no bookings in this category yet."}
            </p>
          </div>
        ) : (
          <div className="admin-bookings-table-wrap">
            <table className="admin-bookings-table">
              <thead>
                <tr>
                  <th>BOOKING</th>
                  <th>CUSTOMER</th>
                  <th>TRAVEL DATE</th>
                  <th>TRAVELLERS</th>
                  <th>AMOUNT</th>
                  <th>PAYMENT</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredBookings.map((booking) => (
                  <tr key={booking.bookingReference}>
                    <td>
                      <strong className="booking-reference">
                        {booking.bookingReference}
                      </strong>
                      <span className="booking-package">
                        {booking.packageTitle || "Travel Package"}
                      </span>
                      <span className="booking-destination">
                        {booking.destination}
                        {booking.country
                          ? `, ${booking.country}`
                          : ""}
                      </span>
                    </td>

                    <td>
                      <strong>
                        {booking.customerName || "Not available"}
                      </strong>
                      <span className="booking-customer-email">
                        {booking.customerEmail || "No email"}
                      </span>
                    </td>

                    <td>{formatDate(booking.travelDate)}</td>

                    <td>
                      <span className="booking-traveller-count">
                        <Users size={15} />
                        {booking.travellers || 0}
                      </span>
                    </td>

                    <td>
                      <strong>
                        {formatPrice(booking.totalEstimatedPrice)}
                      </strong>
                    </td>

                    <td>
                      <span
                        className={`admin-table-payment-status ${
                          booking.paymentStatus === "DEMO_REFUNDED"
                            ? "refunded"
                            : booking.paymentStatus === "DEMO_SUCCESS"
                              ? "success"
                              : "neutral"
                        }`}
                      >
                        {paymentStatusLabels[booking.paymentStatus] ||
                          booking.paymentStatus ||
                          "Not Available"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`booking-status ${booking.status?.toLowerCase()}`}
                      >
                        {statusLabel[booking.status] || booking.status}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="booking-view-button"
                        onClick={() => setSelectedBooking(booking)}
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && filteredBookings.length > 0 && (
          <div className="admin-bookings-footer">
            Showing {filteredBookings.length} of {bookings.length} bookings
          </div>
        )}
      </div>

      {selectedBooking && (
        <div
          className="admin-booking-modal-overlay"
          role="presentation"
          onClick={closeDetails}
        >
          <div
            className="admin-booking-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Booking details"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-booking-modal-header">
              <div>
                <span>BOOKING DETAILS</span>
                <h2>{selectedBooking.bookingReference}</h2>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                aria-label="Close details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="admin-booking-modal-body">
              <div className="booking-detail-status-row">
                <span
                  className={`booking-status ${selectedBooking.status?.toLowerCase()}`}
                >
                  {statusLabel[selectedBooking.status] ||
                    selectedBooking.status}
                </span>

                <span>
                  Requested {formatDateTime(selectedBooking.createdAt)}
                </span>
              </div>

              <div className="booking-detail-section">
                <h3>Customer Information</h3>

                <div className="booking-detail-grid">
                  <div>
                    <UserRound size={17} />
                    <span>
                      <small>Customer Name</small>
                      <strong>
                        {selectedBooking.customerName || "Not available"}
                      </strong>
                    </span>
                  </div>

                  <div>
                    <Mail size={17} />
                    <span>
                      <small>Email Address</small>
                      <strong>
                        {selectedBooking.customerEmail || "Not available"}
                      </strong>
                    </span>
                  </div>

                  <div>
                    <Phone size={17} />
                    <span>
                      <small>Phone Number</small>
                      <strong>
                        {selectedBooking.customerPhone || "Not available"}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="booking-detail-section">
                <h3>Trip Information</h3>

                <div className="booking-detail-grid">
                  <div>
                    <MapPin size={17} />
                    <span>
                      <small>Destination</small>
                      <strong>
                        {selectedBooking.destination || "—"}
                        {selectedBooking.country
                          ? `, ${selectedBooking.country}`
                          : ""}
                      </strong>
                    </span>
                  </div>

                  <div>
                    <CalendarDays size={17} />
                    <span>
                      <small>Travel Date</small>
                      <strong>
                        {formatDate(selectedBooking.travelDate)}
                      </strong>
                    </span>
                  </div>

                  <div>
                    <Clock3 size={17} />
                    <span>
                      <small>Duration</small>
                      <strong>
                        {selectedBooking.duration
                          ? `${selectedBooking.duration} Days`
                          : "—"}
                      </strong>
                    </span>
                  </div>

                  <div>
                    <Plane size={17} />
                    <span>
                      <small>Transport</small>
                      <strong>
                        {selectedBooking.transportName ||
                          selectedBooking.transportMode ||
                          "—"}
                      </strong>
                    </span>
                  </div>

                  <div>
                    <MapPin size={17} />
                    <span>
                      <small>Departure</small>
                      <strong>
                        {selectedBooking.departureLocation ||
                          selectedBooking.departureCityName ||
                          "—"}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="booking-detail-section">
                <h3>Price Breakdown</h3>

                <div className="booking-price-row">
                  <span>Package price per person</span>
                  <strong>
                    {formatPrice(selectedBooking.packagePricePerPerson)}
                  </strong>
                </div>

                <div className="booking-price-row">
                  <span>Transport fare per person</span>
                  <strong>
                    {formatPrice(selectedBooking.transportFarePerPerson)}
                  </strong>
                </div>

                <div className="booking-price-total">
                  <span>Total Estimated Amount</span>
                  <strong>
                    {formatPrice(selectedBooking.totalEstimatedPrice)}
                  </strong>
                </div>
              </div>

              {/* PAYMENT INFORMATION */}

              <div className="booking-detail-section">
                <h3>
                  <Receipt size={17} />
                  Payment Information
                </h3>

                <div className="admin-payment-details">
                  <div>
                    <small>Payment Status</small>
                    <strong
                      className={
                        selectedBooking.paymentStatus === "DEMO_REFUNDED"
                          ? "admin-payment-refunded"
                          : selectedBooking.paymentStatus === "DEMO_SUCCESS"
                            ? "admin-payment-success"
                            : ""
                      }
                    >
                      {paymentStatusLabels[selectedBooking.paymentStatus] ||
                        selectedBooking.paymentStatus ||
                        "Not Available"}
                    </strong>
                  </div>

                  <div>
                    <small>Payment Method</small>
                    <strong className="admin-payment-method">
                      {(() => {
                        const MethodIcon = getPaymentMethodIcon(
                          selectedBooking.paymentMethod
                        );

                        return <MethodIcon size={16} />;
                      })()}

                      {paymentMethodLabels[selectedBooking.paymentMethod] ||
                        "—"}
                    </strong>
                  </div>

                  <div>
                    <small>Payment Reference</small>
                    <strong className="admin-payment-reference">
                      {selectedBooking.paymentReference || "—"}
                    </strong>
                  </div>

                  <div>
                    <small>Paid At</small>
                    <strong>
                      {formatDateTime(selectedBooking.paidAt)}
                    </strong>
                  </div>

                  {(selectedBooking.status === "REJECTED" ||
                    selectedBooking.status === "CANCELLED") && (
                    <>
                      <div>
                        <small>Refund Status</small>
                        <strong
                          className={
                            selectedBooking.refundStatus === "COMPLETED"
                              ? "admin-payment-success"
                              : ""
                          }
                        >
                          {refundStatusLabels[selectedBooking.refundStatus] ||
                            selectedBooking.refundStatus ||
                            "Not Applicable"}
                        </strong>
                      </div>

                      <div>
                        <small>Refund Amount</small>
                        <strong>
                          {selectedBooking.refundAmount != null
                            ? formatPrice(selectedBooking.refundAmount)
                            : "—"}
                        </strong>
                      </div>

                      <div>
                        <small>Refunded At</small>
                        <strong>
                          {formatDateTime(selectedBooking.refundedAt)}
                        </strong>
                      </div>
                    </>
                  )}
                </div>

                <div className="admin-payment-demo-note">
                  <Info size={16} />
                  <span>
                    Demo payment only. No real money was charged or refunded.
                  </span>
                </div>
              </div>

              <div className="booking-detail-section">
                <h3>
                  Traveller Details (
                  {selectedBooking.travellerDetails?.length || 0})
                </h3>

                {selectedBooking.travellerDetails?.length > 0 ? (
                  <div className="booking-travellers-list">
                    {selectedBooking.travellerDetails.map(
                      (traveller, index) => (
                        <div
                          className="booking-traveller-card"
                          key={traveller.id || index}
                        >
                          <div className="booking-traveller-heading">
                            <strong>
                              {traveller.fullName || `Traveller ${index + 1}`}
                            </strong>

                            {traveller.primaryTraveller && (
                              <span>Primary Traveller</span>
                            )}
                          </div>

                          <div className="booking-traveller-info">
                            <span>
                              Age: {traveller.age ?? "—"}
                            </span>
                            <span>
                              Type: {traveller.travellerType || "—"}
                            </span>
                            <span>
                              ID Proof: {traveller.idProofType || "—"}
                            </span>
                            <span>
                              Email: {traveller.email || "—"}
                            </span>
                            <span>
                              Phone: {traveller.phone || "—"}
                            </span>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <p className="booking-no-travellers">
                    Traveller details are unavailable.
                  </p>
                )}
              </div>

              {(selectedBooking.status === "REJECTED" ||
                selectedBooking.status === "CANCELLED") && (
                <div className="booking-detail-section">
                  <h3>Cancellation Information</h3>

                  <div className="booking-cancellation-info">
                    <div>
                      <small>Reason</small>
                      <strong>
                        {selectedBooking.cancellationReason ||
                          "Reason not provided"}
                      </strong>
                    </div>

                    <div>
                      <small>
                        {selectedBooking.status === "REJECTED"
                          ? "Rejected At"
                          : "Cancelled At"}
                      </small>
                      <strong>
                        {formatDateTime(selectedBooking.cancelledAt)}
                      </strong>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {selectedBooking.status === "PENDING" && (
              <div className="admin-booking-modal-actions">
                <button
                  type="button"
                  className="booking-reject-button"
                  disabled={
                    updatingReference === selectedBooking.bookingReference
                  }
                  onClick={() => startStatusUpdate("REJECTED")}
                >
                  <XCircle size={17} />
                  Reject Booking
                </button>

                <button
                  type="button"
                  className="booking-confirm-button"
                  disabled={
                    updatingReference === selectedBooking.bookingReference
                  }
                  onClick={() => startStatusUpdate("CONFIRMED")}
                >
                  <CheckCircle2 size={17} />
                  Confirm Booking
                </button>
              </div>
            )}

            {selectedBooking.status === "CONFIRMED" && (
              <div className="admin-booking-modal-actions">
                <button
                  type="button"
                  className="booking-reject-button"
                  disabled={
                    updatingReference === selectedBooking.bookingReference
                  }
                  onClick={() => startStatusUpdate("CANCELLED")}
                >
                  <Ban size={17} />
                  Cancel Booking
                </button>
              </div>
            )}

            {pendingAction && (
              <div className="admin-booking-reason-panel">
                <div className="admin-booking-reason-heading">
                  <AlertCircle size={19} />

                  <div>
                    <h3>
                      {pendingAction === "REJECTED"
                        ? "Reject Booking"
                        : pendingAction === "CANCELLED"
                          ? "Cancel Booking"
                          : "Confirm Booking"}
                    </h3>

                    <p>
                      {pendingAction === "CONFIRMED"
                        ? "Confirm this customer reservation?"
                        : "Provide a reason. This will be visible in the customer's booking details."}
                    </p>
                  </div>
                </div>

                {pendingAction !== "CONFIRMED" && (
                  <div className="admin-booking-reason-field">
                    <label htmlFor="booking-reason">
                      Reason <span>*</span>
                    </label>

                    <select
                      id="booking-reason"
                      value={reason}
                      onChange={(e) => {
                        setReason(e.target.value);
                        setCustomReason("");
                      }}
                    >
                      <option value="">Select a reason</option>

                      {reasonOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>

                    {reason === "Other" && (
                      <textarea
                        value={customReason}
                        onChange={(e) =>
                          setCustomReason(e.target.value.slice(0, 1000))
                        }
                        placeholder="Enter the reason..."
                        rows={3}
                        maxLength={1000}
                      />
                    )}
                  </div>
                )}

                <div className="admin-booking-reason-actions">
                  <button
                    type="button"
                    className="booking-reason-back"
                    onClick={cancelStatusUpdate}
                    disabled={
                      updatingReference === selectedBooking.bookingReference
                    }
                  >
                    Go Back
                  </button>

                  <button
                    type="button"
                    className={
                      pendingAction === "CONFIRMED"
                        ? "booking-confirm-button"
                        : "booking-reject-button"
                    }
                    onClick={updateBookingStatus}
                    disabled={
                      updatingReference === selectedBooking.bookingReference ||
                      (pendingAction !== "CONFIRMED" &&
                        (!reason ||
                          (reason === "Other" && !customReason.trim())))
                    }
                  >
                    {updatingReference === selectedBooking.bookingReference
                      ? "Updating..."
                      : pendingAction === "CONFIRMED"
                        ? "Confirm Booking"
                        : pendingAction === "REJECTED"
                          ? "Reject Booking"
                          : "Cancel Booking"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminBookings;
