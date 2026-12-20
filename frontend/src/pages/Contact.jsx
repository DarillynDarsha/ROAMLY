import { Mail, MapPin, MessageCircle, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import Navbar from "../components/navigation/Navbar";
import "./Contact.css";

function Contact() {
  const contactOptions = [
    {
      icon: Mail,
      title: "Demo Support Email",
      description:
        "A demonstration contact email for the ROAMLY internship project.",
      value: "support@roamly.com",
      note: "Demo only · Not monitored",
    },
    {
      icon: MessageCircle,
      title: "Travel Assistance",
      description:
        "Explore travel packages and find guidance for planning your journey.",
      value: "Travel guidance available",
      note: null,
    },
    {
      icon: MapPin,
      title: "Our Location",
      description: "ROAMLY travel platform.",
      value: "India",
      note: null,
    },
  ];

  return (
    <>
      <Navbar />

      <main className="contact-page">
        <section className="contact-hero">
          <span className="contact-eyebrow">
            <MessageCircle size={15} />
            WE'RE HERE TO HELP
          </span>

          <h1>
            Let's talk about your
            <span> next trip.</span>
          </h1>

          <p>
            Have questions about destinations, travel packages or your
            booking? Find the information you need to plan your journey
            with ROAMLY.
          </p>
        </section>

        <section className="contact-content">
          <div className="contact-info">
            <span className="contact-eyebrow">GET IN TOUCH</span>

            <h2>We're here to guide you.</h2>

            <p>
              Whether you're exploring travel options or checking an
              existing booking, discover the available ways to get
              assistance.
            </p>

            <div className="contact-cards">
              {contactOptions.map((option) => {
                const Icon = option.icon;

                return (
                  <article className="contact-card" key={option.title}>
                    <div className="contact-card-icon">
                      <Icon size={23} />
                    </div>

                    <div className="contact-card-content">
                      <h3>{option.title}</h3>
                      <p>{option.description}</p>
                      <strong>{option.value}</strong>

                      {option.note && (
                        <span className="contact-help-note">
                          {option.note}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <aside className="contact-help-panel">
            <div className="contact-help-icon">
              <MessageCircle size={27} />
            </div>

            <span className="contact-eyebrow">NEED HELP?</span>

            <h2>Planning a journey?</h2>

            <p>
              Explore our available destinations and travel packages.
              Your next adventure could be closer than you think.
            </p>

            <Link to="/packages" className="contact-primary-button">
              Explore Packages
              <ArrowRight size={17} />
            </Link>

            <div className="contact-help-divider" />

            <span className="contact-help-note">
              Already made a booking?
            </span>

            <Link to="/my-bookings" className="contact-booking-link">
              View My Bookings
            </Link>
          </aside>
        </section>

        <section className="contact-footer-note">
          <h2>Your journey matters to us.</h2>
          <p>
            Thank you for choosing ROAMLY. We look forward to being part
            of your travel experience.
          </p>
        </section>
      </main>
    </>
  );
}

export default Contact;
