import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  User,
  Users,
  Mail,
  Phone,
  CalendarDays,
  MapPin,
  Plane,
  Train,
  Bus,
  Car,
  ShieldCheck,
  Info,
  CheckCircle,
} from "lucide-react";

import "./TravellerDetails.css";

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getTravellerCategory = (age) => {
  if (age === "" || age === null || age === undefined) {
    return "";
  }

  return Number(age) < 18 ? "Child" : "Adult";
};

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

function TravellerDetails() {
  const { slug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const booking = location.state?.bookingDetails;

  const [primaryTraveller, setPrimaryTraveller] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    age: "",
    idProofType: "",
  });

  const [additionalTravellers, setAdditionalTravellers] = useState([]);
  const [errors, setErrors] = useState({});
  const [showMessage, setShowMessage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (!booking) return;

    const additionalCount = Math.max(
      Number(booking.travellers || 1) - 1,
      0
    );

    setAdditionalTravellers(
      Array.from({ length: additionalCount }, () => ({
        firstName: "",
        lastName: "",
        age: "",
        idProofType: "",
      }))
    );
  }, [booking]);

  if (!booking) {
    return (
      <div className="traveller-page">
        <div className="traveller-empty">
          <h2>Booking details not found</h2>
          <p>Please select a package and continue your booking.</p>

          <Link to="/packages" className="traveller-primary-btn">
            Explore Packages
          </Link>
        </div>
      </div>
    );
  }

  const travelPackage = booking.package || {};
  const packagePricing = booking.pricing || {};
  const transport = booking.transport || {};
  const departureCity = booking.departureCity || {};

  const isInternational =
    travelPackage.country?.toLowerCase() !== "india";

  const idProofOptions = isInternational
    ? ["Passport"]
    : [
        "Aadhaar Card",
        "Passport",
        "Driving Licence",
        "Voter ID",
      ];

  const updatePrimaryTraveller = (field, value) => {
    setPrimaryTraveller((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: "",
    }));

    setSubmitError("");
  };

  const updateAdditionalTraveller = (index, field, value) => {
    setAdditionalTravellers((previous) =>
      previous.map((traveller, travellerIndex) =>
        travellerIndex === index
          ? {
              ...traveller,
              [field]: value,
            }
          : traveller
      )
    );

    setErrors((previous) => ({
      ...previous,
      [`traveller-${index}-${field}`]: "",
    }));

    setSubmitError("");
  };

  const validateForm = () => {
    const newErrors = {};

    if (!primaryTraveller.firstName.trim()) {
      newErrors.firstName = "First name is required.";
    }

    if (!primaryTraveller.lastName.trim()) {
      newErrors.lastName = "Last name is required.";
    }

    if (
      !primaryTraveller.age ||
      Number(primaryTraveller.age) < 1 ||
      Number(primaryTraveller.age) > 120
    ) {
      newErrors.age = "Enter a valid age between 1 and 120.";
    }

    if (!primaryTraveller.idProofType) {
      newErrors.idProofType = "Select an ID proof type.";
    }

    if (!primaryTraveller.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(primaryTraveller.email)
    ) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!primaryTraveller.phone.trim()) {
      newErrors.phone = "Phone number is required.";
    } else if (!/^[6-9]\d{9}$/.test(primaryTraveller.phone)) {
      newErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }

    additionalTravellers.forEach((traveller, index) => {
      if (!traveller.firstName.trim()) {
        newErrors[`traveller-${index}-firstName`] =
          "First name is required.";
      }

      if (!traveller.lastName.trim()) {
        newErrors[`traveller-${index}-lastName`] =
          "Last name is required.";
      }

      if (
        !traveller.age ||
        Number(traveller.age) < 1 ||
        Number(traveller.age) > 120
      ) {
        newErrors[`traveller-${index}-age`] =
          "Enter a valid age between 1 and 120.";
      }

      if (!traveller.idProofType) {
        newErrors[`traveller-${index}-idProofType`] =
          "Select an ID proof type.";
      }
    });

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // ============================================
  // CONTINUE TO DEMO PAYMENT
  // ============================================

  const handleContinue = (event) => {
    event.preventDefault();

    if (submitting) return;

    if (!validateForm()) {
      setShowMessage(true);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    const currentPackage = booking.package || {};
    const currentPricing = booking.pricing || {};
    const currentTransport = booking.transport || {};
    const currentDepartureCity = booking.departureCity || {};

    // Validate required booking information
    if (
      !currentPackage.id ||
      !currentDepartureCity.id ||
      !booking.departureLocation ||
      !booking.travelDate ||
      !currentTransport.name
    ) {
      setSubmitError(
        "Some trip information is missing. Please go back and review your trip details."
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    const travellerDetails = {
      primaryTraveller: {
        firstName: primaryTraveller.firstName.trim(),
        lastName: primaryTraveller.lastName.trim(),
        email: primaryTraveller.email.trim(),
        phone: primaryTraveller.phone.trim(),
        age: Number(primaryTraveller.age),
        idProofType: primaryTraveller.idProofType,
        category: getTravellerCategory(primaryTraveller.age),
      },

      additionalTravellers: additionalTravellers.map((traveller) => ({
        firstName: traveller.firstName.trim(),
        lastName: traveller.lastName.trim(),
        age: Number(traveller.age),
        idProofType: traveller.idProofType,
        category: getTravellerCategory(traveller.age),
      })),
    };

    const currency = currentPricing.currency || "INR";

    const packagePrice = Number(
      currentPricing.packagePricePerPerson
    );

    const transportFare = Number(
      currentPricing.transportFarePerPerson
    );

    const totalPrice = Number(
      currentPricing.totalEstimatedPrice
    );

    const transportMode =
      currentTransport.mode || booking.transportMode || "";

    const transportFarePerPerson = Number(
      currentTransport.farePerPerson ?? transportFare
    );

    // BookingRequest payload is sent after demo payment selection.
    const payload = {
      package: {
        id: currentPackage.id,
        slug: currentPackage.slug || slug,
        title: currentPackage.title,
        destination: currentPackage.destination,
        country: currentPackage.country,
        region: currentPackage.region || "",
        image: currentPackage.image || "",
      },

      duration: Number(booking.duration),
      travellers: Number(booking.travellers),
      travelDate: booking.travelDate,

      departureCity: {
        id: currentDepartureCity.id,
        name: currentDepartureCity.name,
        state: currentDepartureCity.state || "",
      },

      departureLocation: booking.departureLocation,

      transport: {
        mode: transportMode,
        name: currentTransport.name,
        farePerPerson: transportFarePerPerson,
        currency,
      },

      pricing: {
        packagePricePerPerson: packagePrice,
        transportFarePerPerson: transportFare,
        totalEstimatedPrice: totalPrice,
        travellers: Number(booking.travellers),
        currency,
      },

      travellerDetails,
    };

    setSubmitting(true);
    setSubmitError("");
    setShowMessage(false);

    navigate(`/booking/${slug}/payment`, {
      state: {
        bookingDetails: booking,
        bookingRequest: payload,
        travellerDetails,
      },
    });
  };

  const handleBack = () => {
    navigate(`/booking/${slug}`, {
      state: {
        bookingDetails: booking,
      },
    });
  };

  const getTransportIcon = () => {
    const mode = String(
      transport.mode || booking.transportMode || ""
    ).toLowerCase();

    if (mode.includes("flight")) return <Plane size={17} />;
    if (mode.includes("train")) return <Train size={17} />;
    if (mode.includes("bus")) return <Bus size={17} />;
    if (mode.includes("cab")) return <Car size={17} />;

    return <MapPin size={17} />;
  };

  const travellerCount = Number(booking.travellers || 1);

  const packagePrice = Number(
    packagePricing.packagePricePerPerson || 0
  );

  const transportPrice = Number(
    packagePricing.transportFarePerPerson || 0
  );

  const totalPrice = Number(
    packagePricing.totalEstimatedPrice || 0
  );

  return (
    <div className="traveller-page">
      <div className="traveller-container">

        {/* PAGE HEADER */}

        <div className="traveller-header">
          <button
            type="button"
            className="traveller-back-btn"
            onClick={handleBack}
          >
            <ArrowLeft size={18} />
            Back to Trip Details
          </button>

          <div className="traveller-heading">
            <span className="traveller-step-label">
              STEP 3 OF 5
            </span>

            <h1>Traveller Details</h1>

            <p>
              Enter the details of everyone travelling on this trip.
            </p>
          </div>
        </div>

        {/* PROGRESS */}

        <div className="traveller-progress">
          <div className="traveller-progress-step completed">
            <CheckCircle size={17} />
            <span>Trip Details</span>
          </div>

          <div className="traveller-progress-line completed" />

          <div className="traveller-progress-step active">
            <Users size={17} />
            <span>Traveller Details</span>
          </div>

          <div className="traveller-progress-line" />

          <div className="traveller-progress-step">
            <ShieldCheck size={17} />
            <span>Demo Payment</span>
          </div>

          <div className="traveller-progress-line" />

          <div className="traveller-progress-step">
            <CheckCircle size={17} />
            <span>Confirmation</span>
          </div>
        </div>

        {showMessage && Object.keys(errors).length > 0 && (
          <div className="traveller-error-message">
            <Info size={18} />
            Please check the highlighted fields and complete the details.
          </div>
        )}

        {submitError && (
          <div className="traveller-error-message">
            <Info size={18} />
            {submitError}
          </div>
        )}

        <div className="traveller-layout">

          {/* LEFT: TRAVELLER FORM */}

          <form
            className="traveller-form"
            onSubmit={handleContinue}
          >

            {/* PRIMARY TRAVELLER */}

            <section className="traveller-card">

              <div className="traveller-card-heading">
                <div className="traveller-card-icon">
                  <User size={20} />
                </div>

                <div>
                  <h2>Primary Traveller</h2>
                  <p>
                    Main contact person for this booking.
                  </p>
                </div>

                <span className="traveller-required-label">
                  Required
                </span>
              </div>

              <div className="traveller-fields">

                <div className="traveller-field">
                  <label htmlFor="primary-firstName">
                    First Name <span>*</span>
                  </label>

                  <input
                    id="primary-firstName"
                    type="text"
                    placeholder="Enter first name"
                    value={primaryTraveller.firstName}
                    onChange={(event) =>
                      updatePrimaryTraveller(
                        "firstName",
                        event.target.value
                      )
                    }
                  />

                  {errors.firstName && (
                    <small className="field-error">
                      {errors.firstName}
                    </small>
                  )}
                </div>

                <div className="traveller-field">
                  <label htmlFor="primary-lastName">
                    Last Name <span>*</span>
                  </label>

                  <input
                    id="primary-lastName"
                    type="text"
                    placeholder="Enter last name"
                    value={primaryTraveller.lastName}
                    onChange={(event) =>
                      updatePrimaryTraveller(
                        "lastName",
                        event.target.value
                      )
                    }
                  />

                  {errors.lastName && (
                    <small className="field-error">
                      {errors.lastName}
                    </small>
                  )}
                </div>

                <div className="traveller-field">
                  <label htmlFor="primary-age">
                    Age <span>*</span>
                  </label>

                  <input
                    id="primary-age"
                    type="number"
                    min="1"
                    max="120"
                    placeholder="Enter age"
                    value={primaryTraveller.age}
                    onChange={(event) =>
                      updatePrimaryTraveller(
                        "age",
                        event.target.value
                      )
                    }
                  />

                  {errors.age && (
                    <small className="field-error">
                      {errors.age}
                    </small>
                  )}
                </div>

                <div className="traveller-field">
                  <label htmlFor="primary-category">
                    Traveller Type
                  </label>

                  <input
                    id="primary-category"
                    type="text"
                    value={
                      getTravellerCategory(primaryTraveller.age) ||
                      "Select age first"
                    }
                    readOnly
                  />
                </div>

                <div className="traveller-field full-field">
                  <label htmlFor="primary-email">
                    Email Address <span>*</span>
                  </label>

                  <div className="traveller-input-icon">
                    <Mail size={17} />

                    <input
                      id="primary-email"
                      type="email"
                      placeholder="Enter email address"
                      value={primaryTraveller.email}
                      onChange={(event) =>
                        updatePrimaryTraveller(
                          "email",
                          event.target.value
                        )
                      }
                    />
                  </div>

                  {errors.email && (
                    <small className="field-error">
                      {errors.email}
                    </small>
                  )}
                </div>

                <div className="traveller-field full-field">
                  <label htmlFor="primary-phone">
                    Mobile Number <span>*</span>
                  </label>

                  <div className="traveller-input-icon">
                    <Phone size={17} />

                    <input
                      id="primary-phone"
                      type="tel"
                      maxLength="10"
                      placeholder="Enter 10-digit mobile number"
                      value={primaryTraveller.phone}
                      onChange={(event) =>
                        updatePrimaryTraveller(
                          "phone",
                          event.target.value.replace(/\D/g, "")
                        )
                      }
                    />
                  </div>

                  {errors.phone && (
                    <small className="field-error">
                      {errors.phone}
                    </small>
                  )}
                </div>

                <div className="traveller-field full-field">
                  <label htmlFor="primary-idProof">
                    ID Proof Type <span>*</span>
                  </label>

                  <select
                    id="primary-idProof"
                    value={primaryTraveller.idProofType}
                    onChange={(event) =>
                      updatePrimaryTraveller(
                        "idProofType",
                        event.target.value
                      )
                    }
                  >
                    <option value="">Select ID proof</option>

                    {idProofOptions.map((proof) => (
                      <option key={proof} value={proof}>
                        {proof}
                      </option>
                    ))}
                  </select>

                  {errors.idProofType && (
                    <small className="field-error">
                      {errors.idProofType}
                    </small>
                  )}
                </div>

              </div>
            </section>

            {/* ADDITIONAL TRAVELLERS */}

            {additionalTravellers.map((traveller, index) => (
              <section
                className="traveller-card"
                key={index}
              >
                <div className="traveller-card-heading">
                  <div className="traveller-card-icon">
                    <Users size={20} />
                  </div>

                  <div>
                    <h2>
                      Traveller {index + 2}
                    </h2>

                    <p>
                      Enter the details of this traveller.
                    </p>
                  </div>

                  <span className="traveller-required-label">
                    Required
                  </span>
                </div>

                <div className="traveller-fields">

                  <div className="traveller-field">
                    <label>
                      First Name <span>*</span>
                    </label>

                    <input
                      type="text"
                      placeholder="Enter first name"
                      value={traveller.firstName}
                      onChange={(event) =>
                        updateAdditionalTraveller(
                          index,
                          "firstName",
                          event.target.value
                        )
                      }
                    />

                    {errors[`traveller-${index}-firstName`] && (
                      <small className="field-error">
                        {errors[`traveller-${index}-firstName`]}
                      </small>
                    )}
                  </div>

                  <div className="traveller-field">
                    <label>
                      Last Name <span>*</span>
                    </label>

                    <input
                      type="text"
                      placeholder="Enter last name"
                      value={traveller.lastName}
                      onChange={(event) =>
                        updateAdditionalTraveller(
                          index,
                          "lastName",
                          event.target.value
                        )
                      }
                    />

                    {errors[`traveller-${index}-lastName`] && (
                      <small className="field-error">
                        {errors[`traveller-${index}-lastName`]}
                      </small>
                    )}
                  </div>

                  <div className="traveller-field">
                    <label>
                      Age <span>*</span>
                    </label>

                    <input
                      type="number"
                      min="1"
                      max="120"
                      placeholder="Enter age"
                      value={traveller.age}
                      onChange={(event) =>
                        updateAdditionalTraveller(
                          index,
                          "age",
                          event.target.value
                        )
                      }
                    />

                    {errors[`traveller-${index}-age`] && (
                      <small className="field-error">
                        {errors[`traveller-${index}-age`]}
                      </small>
                    )}
                  </div>

                  <div className="traveller-field">
                    <label>
                      Traveller Type
                    </label>

                    <input
                      type="text"
                      value={
                        getTravellerCategory(traveller.age) ||
                        "Select age first"
                      }
                      readOnly
                    />
                  </div>

                  <div className="traveller-field full-field">
                    <label>
                      ID Proof Type <span>*</span>
                    </label>

                    <select
                      value={traveller.idProofType}
                      onChange={(event) =>
                        updateAdditionalTraveller(
                          index,
                          "idProofType",
                          event.target.value
                        )
                      }
                    >
                      <option value="">Select ID proof</option>

                      {idProofOptions.map((proof) => (
                        <option key={proof} value={proof}>
                          {proof}
                        </option>
                      ))}
                    </select>

                    {errors[`traveller-${index}-idProofType`] && (
                      <small className="field-error">
                        {errors[`traveller-${index}-idProofType`]}
                      </small>
                    )}
                  </div>

                </div>
              </section>
            ))}

            {/* INFORMATION NOTE */}

            <div className="traveller-info-box">
              <ShieldCheck size={20} />

              <div>
                <h4>Traveller Information</h4>

                <p>
                  Age and ID proof type are collected for every traveller.
                  For international trips, a valid passport and any
                  required travel documents must be available.
                </p>

                <p>
                  This demo collects only the ID proof type.
                  No ID number or document upload is required.
                </p>
              </div>
            </div>

            {/* ACTION BUTTONS */}

            <div className="traveller-actions">
              <button
                type="button"
                className="traveller-secondary-btn"
                onClick={handleBack}
                disabled={submitting}
              >
                <ArrowLeft size={18} />
                Back
              </button>

              <button
                type="submit"
                className="traveller-primary-btn"
                disabled={submitting}
              >
                {submitting
                  ? "Continue to Payment..."
                  : "Continue to Payment"}

                {!submitting && <ArrowRight size={18} />}
              </button>
            </div>

          </form>

          {/* RIGHT: BOOKING SUMMARY */}

          <aside className="traveller-summary">

            <div className="traveller-summary-heading">
              <h2>Booking Summary</h2>
              <ShieldCheck size={21} />
            </div>

            <div className="traveller-summary-package">
              <img
                src={travelPackage.image}
                alt={travelPackage.title || "Travel package"}
              />

              <div>
                <h3>{travelPackage.title}</h3>

                <p>
                  <MapPin size={14} />
                  {travelPackage.destination},{" "}
                  {travelPackage.country}
                </p>
              </div>
            </div>

            <div className="traveller-summary-details">

              <div className="traveller-summary-row">
                <span>
                  <CalendarDays size={16} />
                  Travel Date
                </span>

                <strong>
                  {booking.travelDate || "Not selected"}
                </strong>
              </div>

              <div className="traveller-summary-row">
                <span>
                  <MapPin size={16} />
                  Departure City
                </span>

                <strong>
                  {booking.departureCity?.name || "Not selected"}
                </strong>
              </div>

              <div className="traveller-summary-row">
                <span>
                  {getTransportIcon()}
                  Transport
                </span>

                <strong>
                  {transport.mode || booking.transportMode || "Not selected"}
                </strong>
              </div>

              <div className="traveller-summary-row">
                <span>
                  <Users size={16} />
                  Travellers
                </span>

                <strong>{travellerCount}</strong>
              </div>

              <div className="traveller-summary-row">
                <span>
                  <CalendarDays size={16} />
                  Duration
                </span>

                <strong>
                  {booking.duration || travelPackage.duration || "-"}
                </strong>
              </div>

            </div>

            <div className="traveller-summary-pricing">
              <h3>Price Breakdown</h3>

              <div className="traveller-summary-row">
                <span>Package / person</span>
                <strong>{formatPrice(packagePrice)}</strong>
              </div>

              <div className="traveller-summary-row">
                <span>Transport / person</span>
                <strong>{formatPrice(transportPrice)}</strong>
              </div>

              <div className="traveller-summary-row">
                <span>Number of travellers</span>
                <strong>{travellerCount}</strong>
              </div>

              <div className="traveller-summary-total">
                <span>Total Estimated Price</span>
                <strong>{formatPrice(totalPrice)}</strong>
              </div>
            </div>

            <div className="traveller-summary-note">
              <Info size={17} />

              <p>
                Your booking will be created only after successful demo payment.
                Admin cancellation or rejection will trigger a demo refund.
              </p>
            </div>

          </aside>

        </div>
      </div>
    </div>
  );
}

export default TravellerDetails;
