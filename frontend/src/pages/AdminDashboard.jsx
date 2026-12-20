import { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  IndianRupee,
  Clock3,
  CheckCircle2,
  XCircle,
  RefreshCw,
  AlertCircle,
  Plane,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import "./AdminDashboard.css";

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [statsResponse, bookingsResponse] = await Promise.all([
        api.get("/admin/dashboard/stats"),
        api.get("/admin/bookings"),
      ]);

      setStats(statsResponse.data);

      const bookingData = bookingsResponse.data;

      setBookings(
        Array.isArray(bookingData)
          ? bookingData
          : bookingData?.content || bookingData?.bookings || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load admin dashboard. Please check your admin session."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const totalBookings =
    stats?.totalBookings ?? stats?.total ?? bookings.length;

  const pendingBookings =
    stats?.pendingBookings ??
    stats?.pending ??
    bookings.filter((b) => b.status === "PENDING").length;

  const confirmedBookings =
    stats?.confirmedBookings ??
    stats?.confirmed ??
    bookings.filter((b) => b.status === "CONFIRMED").length;

  const rejectedBookings =
    stats?.rejectedBookings ??
    stats?.rejected ??
    bookings.filter((b) => b.status === "REJECTED").length;

  const totalTravellers =
    stats?.totalTravellers ??
    stats?.totalCustomers ??
    bookings.reduce(
      (sum, booking) => sum + Number(booking.travellers || 0),
      0
    );

  const bookingValue =
    stats?.totalBookingValue ??
    stats?.totalRevenue ??
    bookings
      .filter((booking) => booking.status === "CONFIRMED")
      .reduce(
        (sum, booking) =>
          sum + Number(booking.totalEstimatedPrice || 0),
        0
      );

  const statCards = [
    {
      label: "Total Bookings",
      value: totalBookings,
      icon: CalendarDays,
      type: "total",
    },
    {
      label: "Pending Requests",
      value: pendingBookings,
      icon: Clock3,
      type: "pending",
    },
    {
      label: "Confirmed",
      value: confirmedBookings,
      icon: CheckCircle2,
      type: "confirmed",
    },
    {
      label: "Rejected",
      value: rejectedBookings,
      icon: XCircle,
      type: "rejected",
    },
    {
      label: "Total Travellers",
      value: totalTravellers,
      icon: Users,
      type: "travellers",
    },
    {
      label: "Booking Value",
      value: formatPrice(bookingValue),
      icon: IndianRupee,
      type: "revenue",
    },
  ];

  if (loading && !stats) {
    return (
      <div className="admin-loading">
        <div className="admin-loader" />
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <main className="admin-dashboard">
      <div className="admin-dashboard-container">
        <header className="admin-page-header">
          <div>
            <div className="admin-heading-label">
              <LayoutDashboard size={15} />
              ADMINISTRATION
            </div>

            <h1>Dashboard Overview</h1>

            <p>
              Monitor your travel operations and track booking
              performance.
            </p>
          </div>

          <button
            type="button"
            className="admin-refresh-button"
            onClick={fetchDashboard}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "admin-refresh-spin" : ""}
            />
            Refresh
          </button>
        </header>

        {error && (
          <div className="admin-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <section className="admin-stats-grid">
          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <article
                className={`admin-stat-card admin-stat-${card.type}`}
                key={card.type}
              >
                <div className="admin-stat-top">
                  <span>{card.label}</span>

                  <div className="admin-stat-icon">
                    <Icon size={19} />
                  </div>
                </div>

                <strong>{card.value}</strong>
              </article>
            );
          })}
        </section>

        <section className="admin-dashboard-overview">
  <div className="admin-overview-header">
    <div>
      <span className="admin-section-label">
        MANAGEMENT CENTER
      </span>
      <h2>Booking Overview</h2>
      <p>Track reservation activity across ROAMLY.</p>
    </div>

    <button
      type="button"
      className="admin-manage-bookings-button"
      onClick={() => navigate("/admin/bookings")}
    >
      Manage Bookings
      <ArrowRight size={17} />
    </button>
  </div>

  <div className="admin-overview-main">
    <div className="admin-overview-total">
      <span>Total Reservations</span>
      <strong>{totalBookings}</strong>
      <p>All registered customer bookings</p>
    </div>

    <div className="admin-overview-statuses">
      <div className="overview-status-item">
        <span className="overview-status-dot confirmed-dot" />
        <div>
          <small>Confirmed</small>
          <strong>{confirmedBookings}</strong>
        </div>
      </div>

      <div className="overview-status-item">
        <span className="overview-status-dot pending-dot" />
        <div>
          <small>Pending</small>
          <strong>{pendingBookings}</strong>
        </div>
      </div>

      <div className="overview-status-item">
        <span className="overview-status-dot rejected-dot" />
        <div>
          <small>Rejected</small>
          <strong>{rejectedBookings}</strong>
        </div>
      </div>
    </div>
  </div>

  <div className="admin-overview-progress">
    <div className="overview-progress-heading">
      <span>Booking Distribution</span>
      <strong>{totalBookings} Bookings</strong>
    </div>

    <div className="overview-progress-track">
      <div
        className="overview-progress-confirmed"
        style={{
          width: `${totalBookings ? (confirmedBookings / totalBookings) * 100 : 0}%`,
        }}
      />

      <div
        className="overview-progress-pending"
        style={{
          width: `${totalBookings ? (pendingBookings / totalBookings) * 100 : 0}%`,
        }}
      />

      <div
        className="overview-progress-rejected"
        style={{
          width: `${totalBookings ? (rejectedBookings / totalBookings) * 100 : 0}%`,
        }}
      />
    </div>
  </div>
</section>

        <footer className="admin-dashboard-footer">
          <span>
            <Plane size={15} />
            ROAMLY Administration
          </span>

          <span>Booking management system</span>
        </footer>
      </div>
    </main>
  );
}

export default AdminDashboard;
