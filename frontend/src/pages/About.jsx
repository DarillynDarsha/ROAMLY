import {
  Compass,
  Heart,
  Globe,
  ShieldCheck,
  MapPin,
  Search,
  CalendarCheck,
  Plane,
  ArrowRight,
  Sparkles,
} from "lucide-react";

import { Link } from "react-router-dom";
import Navbar from "../components/navigation/Navbar";
import "./About.css";

function About() {
  const features = [
    {
      icon: Compass,
      title: "Discover Destinations",
      description:
        "Explore interesting destinations and discover places worth experiencing.",
    },
    {
      icon: Heart,
      title: "Thoughtfully Designed Trips",
      description:
        "Find travel packages designed to make planning your next journey easier.",
    },
    {
      icon: Globe,
      title: "Explore More",
      description:
        "Discover different places, cultures and experiences across the world.",
    },
    {
      icon: ShieldCheck,
      title: "Booking Management",
      description:
        "Submit booking requests and conveniently track their status in one place.",
    },
  ];

  const steps = [
    {
      number: "01",
      icon: Search,
      title: "Explore",
      description:
        "Browse destinations and discover travel packages that interest you.",
    },
    {
      number: "02",
      icon: CalendarCheck,
      title: "Plan Your Trip",
      description:
        "Choose your travel date, transport and traveller details.",
    },
    {
      number: "03",
      icon: Plane,
      title: "Manage Your Booking",
      description:
        "Submit your request and track its confirmation through your account.",
    },
  ];

  return (
    <>
      <Navbar />

      <main className="about-page">
        <section className="about-hero">
          <div className="about-hero-content">
            <span className="about-eyebrow">
              <Sparkles size={15} />
              ABOUT ROAMLY
            </span>

            <h1>
              Every journey
              <br />
              begins with a
              <span> discovery.</span>
            </h1>

            <p>
              We believe travel planning should feel as exciting as the
              journey itself. ROAMLY brings destinations, travel packages
              and booking management together in one simple platform.
            </p>

            <Link to="/packages" className="about-primary-button">
              Explore Our Packages
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="about-hero-image">
            <img
              src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=85"
              alt="Beautiful ocean coastline and blue sea"
            />

            <div className="about-image-caption">
              <MapPin size={17} />
              <div>
                <strong>Discover Somewhere New</strong>
                <span>Your next journey starts here.</span>
              </div>
            </div>
          </div>
        </section>

        <section className="about-story">
          <div className="about-story-label">
            <span className="about-eyebrow">OUR STORY</span>
            <h2>
              Travel planning,
              <span> made simpler.</span>
            </h2>
          </div>

          <div className="about-story-content">
            <p>
              ROAMLY is a travel booking platform created to make exploring
              destinations and planning trips more convenient.
            </p>

            <p>
              From discovering destinations to selecting travel packages
              and managing booking requests, the platform brings essential
              travel planning steps into one organized experience.
            </p>

            <p>
              Our goal is simple: help travellers explore more and plan
              better, with a straightforward and user-friendly experience.
            </p>
          </div>
        </section>

        <section className="about-features">
          <div className="about-section-heading">
            <span className="about-eyebrow">THE ROAMLY EXPERIENCE</span>

            <h2>
              Everything starts with
              <span> a better plan.</span>
            </h2>

            <p>
              Explore the features that make planning and managing your
              travel experience easier.
            </p>
          </div>

          <div className="about-feature-grid">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article className="about-feature-card" key={feature.title}>
                  <div className="about-feature-icon">
                    <Icon size={25} />
                  </div>

                  <h3>{feature.title}</h3>

                  <p>{feature.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="about-process">
          <div className="about-section-heading">
            <span className="about-eyebrow">HOW IT WORKS</span>

            <h2>
              From inspiration
              <span> to confirmation.</span>
            </h2>

            <p>
              Your travel planning journey with ROAMLY follows three
              simple steps.
            </p>
          </div>

          <div className="about-process-grid">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <article className="about-process-card" key={step.number}>
                  <div className="about-process-top">
                    <span>{step.number}</span>
                    <Icon size={24} />
                  </div>

                  <h3>{step.title}</h3>

                  <p>{step.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="about-cta">
          <div>
            <span className="about-eyebrow">YOUR NEXT ADVENTURE</span>

            <h2>
              The world is waiting.
              <br />
              <span>Where will you go?</span>
            </h2>

            <p>
              Discover destinations, explore packages and start planning
              your next journey with ROAMLY.
            </p>
          </div>

          <Link to="/destinations" className="about-cta-button">
            Discover Destinations
            <ArrowRight size={17} />
          </Link>
        </section>
      </main>
    </>
  );
}

export default About;
