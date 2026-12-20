import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Landmark,
  ShieldCheck,
  Smartphone,
  AlertCircle,
  LoaderCircle,
  LockKeyhole,
  MapPin,
  CalendarDays,
  Users,
} from "lucide-react";

import api from "../services/api";
import "./DemoPayment.css";

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const paymentMethods = [
  {
    id: "DEMO_UPI",
    name: "UPI",
    description: "Simulated UPI payment",
    icon: Smartphone,
  },
  {
    id: "DEMO_CARD",
    name: "Credit / Debit Card",
    description: "Simulated card payment",
    icon: CreditCard,
  },
  {
    id: "DEMO_NET_BANKING",
    name: "Net Banking",
    description: "Simulated internet banking",
    icon: Landmark,
  },
];

function DemoPayment() {
  const { slug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const bookingDetails = location.state?.bookingDetails;
  const bookingRequest = location.state?.bookingRequest;
  const travellerDetails = location.state?.travellerDetails;

  const [selectedMethod, setSelectedMethod] = useState("DEMO_UPI");
  const [processing, setProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [paymentMessage, setPaymentMessage] = useState("");

  if (!bookingDetails || !bookingRequest || !travellerDetails) {
    return (
      <div className="demo-payment-page">
        <div className="demo-payment-empty">
          <AlertCircle size={42} />

          <h2>Payment Details Not Found</h2>

          <p>
            Your booking information is missing.
            Please start the booking process again.
          </p>

          <button
            type="button"
            onClick={() => navigate("/packages")}
          >
            Explore Packages
          </button>
        </div>
      </div>
    );
  }

  const travelPackage = bookingDetails.package || {};
  const pricing = bookingDetails.pricing || {};

  const totalAmount = Number(
    pricing.totalEstimatedPrice || 0
  );

  const travellerCount = Number(
    bookingDetails.travellers || 1
  );

  const handleBack = () => {
    navigate(`/booking/${slug}/travellers`, {
      state: {
        bookingDetails,
      },
    });
  };

  const handlePayment = async (paymentOutcome) => {
    if (processing) return;

    if (!selectedMethod) {
      setPaymentError("Please select a payment method.");
      return;
    }

    if (totalAmount <= 0) {
      setPaymentError("Invalid booking amount. Please review your trip details.");
      return;
    }

    setProcessing(true);
    setPaymentError("");
    setPaymentMessage("");

    try {
      const response = await api.post("/bookings/demo-payment", {
        bookingRequest,
        paymentMethod: selectedMethod,
        paymentOutcome,
      });

      const paymentResponse = response.data;

      if (paymentOutcome === "FAILURE" || !paymentResponse?.successful) {
        setPaymentMessage(
          paymentResponse?.message ||
          "Demo payment failed. No booking has been created. Please try again."
        );

        setProcessing(false);
        return;
      }

      if (!paymentResponse.bookingReference) {
        throw new Error(
          "Payment succeeded, but booking reference was not received."
        );
      }

      // Fetch complete booking details after successful payment.
      const bookingDetailsResponse = await api.get(
        `/bookings/${paymentResponse.bookingReference}`
      );

      navigate(`/booking/${slug}/confirmation`, {
        state: {
          bookingDetails,
          travellerDetails,
          bookingResponse: bookingDetailsResponse.data,
        },
        replace: true,
      });
    } catch (error) {
      console.error("Demo payment failed:", error);

      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Unable to process demo payment. Please try again.";

      setPaymentError(message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="demo-payment-page">
      <div className="demo-payment-container">

        {/* HEADER */}

        <div className="demo-payment-header">
          <button
            type="button"
            className="demo-payment-back"
            onClick={handleBack}
            disabled={processing}
          >
            <ArrowLeft size={18} />
            Back to Traveller Details
          </button>

          <div className="demo-payment-heading">
            <span>STEP 4 OF 5</span>

            <h1>Complete Your Payment</h1>

            <p>
              Select a payment method to complete your demo booking.
            </p>
          </div>
        </div>

        {/* PROGRESS */}

        <div className="demo-payment-progress">
          <div className="demo-progress-step completed">
            <CheckCircle2 size={17} />
            <span>Trip Details</span>
          </div>

          <div className="demo-progress-line completed" />

          <div className="demo-progress-step completed">
            <CheckCircle2 size={17} />
            <span>Traveller Details</span>
          </div>

          <div className="demo-progress-line completed" />

          <div className="demo-progress-step active">
            <CreditCard size={17} />
            <span>Demo Payment</span>
          </div>

          <div className="demo-progress-line" />

          <div className="demo-progress-step">
            <CheckCircle2 size={17} />
            <span>Confirmation</span>
          </div>
        </div>

        {/* DEMO NOTICE */}

        <div className="demo-payment-notice">
          <ShieldCheck size={21} />

          <div>
            <strong>Demo Payment Environment</strong>

            <p>
              This is a simulated payment for the ROAMLY academic project.
              No real money will be charged or transferred.
            </p>
          </div>
        </div>

        {paymentError && (
          <div className="demo-payment-error">
            <AlertCircle size={19} />
            <span>{paymentError}</span>
          </div>
        )}

        {paymentMessage && (
          <div className="demo-payment-failure">
            <AlertCircle size={19} />
            <span>{paymentMessage}</span>
          </div>
        )}

        <div className="demo-payment-layout">

          {/* PAYMENT METHODS */}

          <section className="demo-payment-card">

            <div className="demo-payment-card-heading">
              <div>
                <h2>Choose Payment Method</h2>

                <p>
                  Select how you want to simulate your payment.
                </p>
              </div>

              <LockKeyhole size={22} />
            </div>

            <div className="demo-payment-methods">

              {paymentMethods.map((method) => {
                const Icon = method.icon;

                const isSelected =
                  selectedMethod === method.id;

                return (
                  <button
                    type="button"
                    key={method.id}
                    className={`demo-payment-method ${
                      isSelected ? "selected" : ""
                    }`}
                    onClick={() => {
                      setSelectedMethod(method.id);
                      setPaymentError("");
                      setPaymentMessage("");
                    }}
                    disabled={processing}
                  >
                    <div className="demo-method-icon">
                      <Icon size={23} />
                    </div>

                    <div className="demo-method-info">
                      <strong>{method.name}</strong>
                      <span>{method.description}</span>
                    </div>

                    <div className="demo-method-radio">
                      {isSelected && <span />}
                    </div>
                  </button>
                );
              })}

            </div>

            <div className="demo-payment-security">
              <ShieldCheck size={19} />

              <div>
                <strong>Secure Demo Transaction</strong>

                <p>
                  No actual banking credentials or card information
                  are required for this demonstration.
                </p>
              </div>
            </div>

            {/* PAYMENT ACTIONS */}

                    <div className="demo-payment-actions">

                    <button
                        type="button"
                        className="demo-payment-success-btn"
                        onClick={() => handlePayment("SUCCESS")}
                        disabled={processing}
                    >
                        {processing ? (
                        <>
                            <LoaderCircle
                            size={18}
                            className="demo-loading-icon"
                            />
                            Processing...
                        </>
                        ) : (
                        <>
                            <CheckCircle2 size={18} />
                            Simulate Successful Payment – Pay {formatPrice(totalAmount)}
                            <ArrowRight size={18} />
                        </>
                        )}
                    </button>

                    <button
                        type="button"
                        className="demo-payment-fail-btn"
                        onClick={() => handlePayment("FAILURE")}
                        disabled={processing}
                    >
                        {processing ? (
                        <LoaderCircle size={18} className="demo-loading-icon" />
                        ) : (
                        <AlertCircle size={18} />
                        )}

                        Simulate Failed Payment
                    </button>

                    </div>

                    <p className="demo-payment-action-note">
                    Use the success button to create your booking.
                    The failure button demonstrates a declined payment.
                    </p>

          </section>

          {/* BOOKING SUMMARY */}

          <aside className="demo-payment-summary">

            <div className="demo-summary-heading">
              <h2>Booking Summary</h2>
              <ShieldCheck size={21} />
            </div>

            <div className="demo-summary-package">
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

            <div className="demo-summary-details">

              <div className="demo-summary-row">
                <span>
                  <CalendarDays size={16} />
                  Travel Date
                </span>

                <strong>
                  {bookingDetails.travelDate}
                </strong>
              </div>

              <div className="demo-summary-row">
                <span>
                  <Users size={16} />
                  Travellers
                </span>

                <strong>{travellerCount}</strong>
              </div>

              <div className="demo-summary-row">
                <span>Departure City</span>

                <strong>
                  {bookingDetails.departureCity?.name || "-"}
                </strong>
              </div>

              <div className="demo-summary-row">
                <span>Transport</span>

                <strong>
                  {bookingDetails.transport?.mode ||
                    bookingDetails.transportMode ||
                    "-"}
                </strong>
              </div>

            </div>

            <div className="demo-summary-pricing">

              <h3>Price Breakdown</h3>

              <div className="demo-summary-row">
                <span>Package / person</span>

                <strong>
                  {formatPrice(pricing.packagePricePerPerson)}
                </strong>
              </div>

              <div className="demo-summary-row">
                <span>Transport / person</span>

                <strong>
                  {formatPrice(pricing.transportFarePerPerson)}
                </strong>
              </div>

              <div className="demo-summary-row">
                <span>Number of travellers</span>

                <strong>{travellerCount}</strong>
              </div>

              <div className="demo-summary-total">
                <span>Total Amount</span>

                <strong>
                  {formatPrice(totalAmount)}
                </strong>
              </div>

            </div>

            <div className="demo-summary-footer">
              <ShieldCheck size={18} />

              <p>
                Your booking will be confirmed after successful
                demo payment.
              </p>
            </div>

          </aside>

        </div>
      </div>
    </div>
  );
}

export default DemoPayment;
