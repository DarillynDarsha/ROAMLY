import { useEffect } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import Home from "./pages/Home";
import Destinations from "./pages/Destinations";
import DestinationDetails from "./pages/DestinationDetails";
import Packages from "./pages/Packages";
import PackageDetails from "./pages/PackageDetails";
import TripDetails from "./pages/TripDetails";
import TravellerDetails from "./pages/TravellerDetails";
import DemoPayment from "./pages/DemoPayment";
import BookingConfirmation from "./pages/BookingConfirmation";
import MyBookings from "./pages/MyBookings";
import Ticket from "./pages/Ticket";

import AdminDashboard from "./pages/AdminDashboard";
import AdminBookings from "./pages/AdminBookings";
import AdminCustomers from "./pages/AdminCustomers";
import AdminDestinations from "./pages/AdminDestinations";
import AdminPackages from "./pages/AdminPackages";

import Login from "./pages/Login";
import Register from "./pages/Register";
import About from "./pages/About";
import Contact from "./pages/Contact";

import AdminLayout from "./components/admin/AdminLayout";

import ScrollToTop from "./components/common/ScrollToTop";
import { AuthProvider, useAuth } from "./context/AuthContext";
import api from "./services/api";

// Prevent duplicate wake-up processes in React StrictMode.
let wakeUpPromise = null;

// Automatically wake up Render backend.
function wakeUpBackend() {
  if (wakeUpPromise) {
    return wakeUpPromise;
  }

  wakeUpPromise = (async () => {
    const retryDelays = [
      5000,
      10000,
      15000,
      30000,
      60000,
    ];

    let attempt = 0;

    while (true) {
      try {
        console.log("ROAMLY: Checking backend availability...");

        await api.get("/destinations", {
          timeout: 180000,
        });

        console.log("ROAMLY: Backend is ready!");

        break;
      } catch (error) {
        const delay =
          retryDelays[
            Math.min(attempt, retryDelays.length - 1)
          ];

        console.warn(
          `ROAMLY: Backend unavailable. Retrying in ${
            delay / 1000
          } seconds.`,
          error.message
        );

        await new Promise((resolve) =>
          setTimeout(resolve, delay)
        );

        attempt++;
      }
    }
  })();

  return wakeUpPromise;
}

// Protected Routes
function ProtectedRoute({
  adminOnly = false,
  customerOnly = false,
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="auth-loading">
        Loading your account...
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  if (adminOnly && user.role !== "ADMIN") {
    return <Navigate to="/" replace />;
  }

  if (customerOnly && user.role !== "CUSTOMER") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Outlet />;
}

// Application Routes
function AppRoutes() {
  const { user, loading } = useAuth();

  // Start backend wake-up automatically when website opens.
  useEffect(() => {
    wakeUpBackend();
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />

      <Routes>
        {/* PUBLIC PAGES */}

        <Route path="/" element={<Home />} />

        <Route
          path="/destinations"
          element={<Destinations />}
        />

        <Route
          path="/destinations/:id"
          element={<DestinationDetails />}
        />

        <Route
          path="/packages"
          element={<Packages />}
        />

        <Route
          path="/packages/:slug"
          element={<PackageDetails />}
        />

        <Route path="/about" element={<About />} />

        <Route path="/contact" element={<Contact />} />

        {/* LOGIN */}

        <Route
          path="/login"
          element={
            loading ? (
              <div className="auth-loading">
                Loading...
              </div>
            ) : user ? (
              <Navigate
                to={
                  user.role === "ADMIN"
                    ? "/admin/dashboard"
                    : "/"
                }
                replace
              />
            ) : (
              <Login />
            )
          }
        />

        {/* REGISTER */}

        <Route
          path="/register"
          element={
            loading ? (
              <div className="auth-loading">
                Loading...
              </div>
            ) : user ? (
              <Navigate
                to={
                  user.role === "ADMIN"
                    ? "/admin/dashboard"
                    : "/"
                }
                replace
              />
            ) : (
              <Register />
            )
          }
        />

        {/* CUSTOMER PROTECTED PAGES */}

        <Route element={<ProtectedRoute customerOnly />}>
          <Route
            path="/my-bookings"
            element={<MyBookings />}
          />

          <Route
            path="/booking/:slug"
            element={<TripDetails />}
          />

          <Route
            path="/booking/:slug/travellers"
            element={<TravellerDetails />}
          />

          <Route
            path="/booking/:slug/payment"
            element={<DemoPayment />}
          />

          <Route
            path="/booking/:slug/confirmation"
            element={<BookingConfirmation />}
          />

          <Route
            path="/ticket/:bookingReference"
            element={<Ticket />}
          />
        </Route>

        {/* ADMIN PROTECTED PAGES */}

        <Route element={<ProtectedRoute adminOnly />}>
          <Route element={<AdminLayout />}>
            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />

            <Route
              path="/admin/bookings"
              element={<AdminBookings />}
            />

            <Route
              path="/admin/customers"
              element={<AdminCustomers />}
            />

            <Route
              path="/admin/destinations"
              element={<AdminDestinations />}
            />

            <Route
              path="/admin/packages"
              element={<AdminPackages />}
            />
          </Route>
        </Route>

        {/* INVALID URL */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

// Main App
function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;