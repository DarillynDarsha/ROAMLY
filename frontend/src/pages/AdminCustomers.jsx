import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  UserCheck,
  CalendarDays,
  Search,
  RefreshCw,
  Mail,
  Phone,
  ClipboardList,
  AlertCircle,
} from "lucide-react";

import api from "../services/api";
import "./AdminCustomers.css";

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchCustomers = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/admin/customers");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.content || [];

      setCustomers(data);
    } catch (err) {
      console.error("Failed to fetch customers:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load customers. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const filteredCustomers = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return customers;

    return customers.filter((customer) => {
      return (
        customer.name?.toLowerCase().includes(search) ||
        customer.email?.toLowerCase().includes(search) ||
        customer.phone?.toLowerCase().includes(search)
      );
    });
  }, [customers, searchTerm]);

  const customersWithBookings = customers.filter(
    (customer) => Number(customer.totalBookings) > 0
  ).length;

  const totalBookings = customers.reduce(
    (total, customer) => total + Number(customer.totalBookings || 0),
    0
  );

  const formatDate = (dateValue) => {
    if (!dateValue) return "Not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "Not available";

    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);
  };

  return (
    <div className="admin-customers-page">
      <div className="admin-customers-header">
        <div>
          <span className="admin-customers-eyebrow">
            CUSTOMER MANAGEMENT
          </span>

          <h1>Customers</h1>

          <p>
            View registered customers and their booking activity.
          </p>
        </div>

        <button
          className="customers-refresh-btn"
          onClick={() => fetchCustomers(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "refresh-spinning" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* STATISTICS */}

      <div className="customers-stats-grid">
        <div className="customers-stat-card">
          <div className="customers-stat-icon">
            <Users size={21} />
          </div>

          <div>
            <span>Total Customers</span>
            <h2>{customers.length}</h2>
            <p>Registered accounts</p>
          </div>
        </div>

        <div className="customers-stat-card">
          <div className="customers-stat-icon">
            <UserCheck size={21} />
          </div>

          <div>
            <span>Active Customers</span>
            <h2>{customersWithBookings}</h2>
            <p>Customers with bookings</p>
          </div>
        </div>

        <div className="customers-stat-card">
          <div className="customers-stat-icon">
            <ClipboardList size={21} />
          </div>

          <div>
            <span>Total Bookings</span>
            <h2>{totalBookings}</h2>
            <p>Across all customers</p>
          </div>
        </div>
      </div>

      {/* CUSTOMER LIST */}

      <section className="customers-table-section">
        <div className="customers-table-header">
          <div>
            <h2>Registered Customers</h2>
            <p>
              {filteredCustomers.length} customers found
            </p>
          </div>

          <div className="customers-search-box">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search name, email or phone..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
        </div>

        {error && (
          <div className="customers-error">
            <AlertCircle size={19} />
            <span>{error}</span>

            <button onClick={() => fetchCustomers()}>
              Try Again
            </button>
          </div>
        )}

        {loading ? (
          <div className="customers-state">
            <RefreshCw size={25} className="refresh-spinning" />
            <p>Loading customers...</p>
          </div>
        ) : !error && filteredCustomers.length === 0 ? (
          <div className="customers-state">
            <Users size={34} />

            <h3>
              {searchTerm ? "No matching customers" : "No customers yet"}
            </h3>

            <p>
              {searchTerm
                ? "Try searching with another name, email or phone number."
                : "Registered customer accounts will appear here."}
            </p>
          </div>
        ) : !error ? (
          <div className="customers-table-wrapper">
            <table className="customers-table">
              <thead>
                <tr>
                  <th>CUSTOMER</th>
                  <th>CONTACT DETAILS</th>
                  <th>REGISTERED DATE</th>
                  <th>BOOKINGS</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div className="customer-name-cell">
                        <div className="customer-avatar">
                          {customer.name?.charAt(0)?.toUpperCase() || "C"}
                        </div>

                        <div>
                          <strong>{customer.name || "Unknown Customer"}</strong>
                          <span>Customer #{customer.id}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="customer-contact-cell">
                        <div>
                          <Mail size={14} />
                          <span>{customer.email || "Not available"}</span>
                        </div>

                        <div>
                          <Phone size={14} />
                          <span>{customer.phone || "Not available"}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="customer-date-cell">
                        <CalendarDays size={15} />
                        {formatDate(customer.registeredAt)}
                      </div>
                    </td>

                    <td>
                      <span className="customer-booking-count">
                        {customer.totalBookings || 0}
                        <span>
                          {Number(customer.totalBookings) === 1
                            ? " booking"
                            : " bookings"}
                        </span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </div>
  );
}

export default AdminCustomers;
