import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Clock3,
  Compass,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";

import Navbar from "../components/navigation/Navbar";
import PlaceImage from "../components/common/PlaceImage";
import { destinations } from "../data/destinations";

import "../styles/DestinationDetails.css";

const experienceByCategory = {
  Beach: "Tropical Beach Escape",
  Mountain: "Mountain Adventure",
  Nature: "Nature and Scenic Escape",
  City: "City and Cultural Experience",
};

const activitiesByCategory = {
  Beach: [
    "Explore beautiful beaches and coastal scenery",
    "Discover local island attractions",
    "Enjoy relaxing seaside experiences",
    "Experience local food and culture",
  ],
  Mountain: [
    "Explore scenic mountain landscapes",
    "Discover beautiful valleys and viewpoints",
    "Enjoy nature and outdoor experiences",
    "Experience local mountain culture",
  ],
  Nature: [
    "Explore beautiful natural landscapes",
    "Discover local wildlife and greenery",
    "Enjoy peaceful outdoor experiences",
    "Experience local food and culture",
  ],
  City: [
    "Explore popular city landmarks",
    "Discover historic attractions",
    "Experience local food and shopping",
    "Explore the destination's culture",
  ],
};

// FAMOUS PLACE CARD

function DestinationPlaceCard({ place, destination, index }) {
  return (
    <article className="destination-place-card">
      <div className="destination-place-image">
        <PlaceImage
          placeName={place.name}
          destinationName={destination.name}
          fallbackImage={destination.image}
        />

        <span className="destination-place-number">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <div className="destination-place-content">
        <div className="destination-place-location">
          <MapPin size={15} />
          <span>{destination.name}</span>
        </div>

        <h3>{place.name}</h3>

        <p>{place.description}</p>
      </div>
    </article>
  );
}

// DESTINATION DETAILS PAGE

function DestinationDetails() {
  const { id } = useParams();

  const destination = destinations.find(
    (item) => item.id === Number(id)
  );

  // DESTINATION NOT FOUND

  if (!destination) {
    return (
      <>
        <Navbar />

        <main className="destination-not-found">
          <Compass size={48} />

          <h1>Destination Not Found</h1>

          <p>
            The destination you are looking for is not available.
          </p>

          <Link to="/destinations" className="primary-btn">
            <ArrowLeft size={17} />
            Explore Destinations
          </Link>
        </main>
      </>
    );
  }

  // CATEGORY-BASED INFORMATION

  const experience =
    experienceByCategory[destination.category] ||
    "Explore Something New";

  const activities =
    activitiesByCategory[destination.category] ||
    activitiesByCategory.Nature;

  // DESTINATION PLACES

  const places =
    destination.places?.length > 0
      ? destination.places
      : (destination.highlights || []).map((place) => ({
          name: place,
          description: `Discover ${place} during your journey to ${destination.name}.`,
        }));

  return (
    <>
      <Navbar />

      <main className="destination-details-page">

        {/* HERO SECTION */}

        <section className="destination-details-hero">
          <img
            src={destination.image}
            alt={destination.name}
          />

          <div className="destination-details-overlay" />

          <div className="container destination-details-hero-content">
            <Link
              to="/destinations"
              className="destination-back-link"
            >
              <ArrowLeft size={17} />
              All Destinations
            </Link>

            <span className="destination-details-eyebrow">
              {destination.region} · {destination.category}
            </span>

            <h1>{destination.name}</h1>

            <div className="destination-details-location">
              <MapPin size={18} />
              {destination.country}
            </div>

            <p>{experience}</p>
          </div>
        </section>

        {/* QUICK INFORMATION */}

        <section className="destination-quick-info">
          <div className="container destination-quick-grid">

            <div className="destination-quick-item">
              <MapPin size={22} />

              <div>
                <span>Destination</span>
                <strong>{destination.country}</strong>
              </div>
            </div>

            <div className="destination-quick-item">
              <Clock3 size={22} />

              <div>
                <span>Recommended Duration</span>
                <strong>{destination.duration}</strong>
              </div>
            </div>

            <div className="destination-quick-item">
              <CalendarDays size={22} />

              <div>
                <span>Travel Planning</span>
                <strong>Seasonal guidance</strong>
              </div>
            </div>

            <div className="destination-quick-item">
              <Compass size={22} />

              <div>
                <span>Travel Category</span>
                <strong>{destination.category}</strong>
              </div>
            </div>

          </div>
        </section>

        {/* ABOUT DESTINATION */}

        <section className="destination-about-section">
          <div className="container destination-about-grid">

            <div className="destination-about-content">
              <span className="section-eyebrow">
                DISCOVER THE DESTINATION
              </span>

              <h2>
                Experience the beauty of{" "}
                <span>{destination.name}.</span>
              </h2>

              <p>{destination.description}</p>

              <p>
                Whether you are looking for relaxation, exploration
                or new experiences, {destination.name} offers
                opportunities to create memorable journeys.
              </p>

              <div className="destination-about-note">
                <CheckCircle2 size={19} />
                Curated destination information by ROAMLY
              </div>
            </div>

            <div className="destination-about-image">
              <img
                src={destination.image}
                alt={`Scenery of ${destination.name}`}
                loading="lazy"
                decoding="async"
              />

              <div className="destination-image-caption">
                <span>EXPLORE</span>
                <strong>{destination.name}</strong>
              </div>
            </div>

          </div>
        </section>

        {/* FAMOUS PLACES */}

        <section className="destination-highlights-section">
          <div className="container">

            <div className="destination-section-heading">
              <span className="section-eyebrow">
                PLACES TO DISCOVER
              </span>

              <h2>
                Explore the beauty of{" "}
                <span>{destination.name}.</span>
              </h2>

              <p>
                Discover popular attractions and memorable
                places to explore during your journey.
              </p>
            </div>

            <div className="destination-places-grid">
              {places.map((place, index) => (
                <DestinationPlaceCard
                  key={`${destination.id}-${place.name}-${index}`}
                  place={place}
                  destination={destination}
                  index={index}
                />
              ))}
            </div>

          </div>
        </section>

        {/* EXPERIENCES */}

        <section className="destination-experiences-section">
          <div className="container destination-experiences-grid">

            <div>
              <span className="section-eyebrow">
                TRAVEL INSPIRATION
              </span>

              <h2>
                Make every moment{" "}
                <span>meaningful.</span>
              </h2>

              <p>
                Discover experiences that make your journey
                to {destination.name} special.
              </p>
            </div>

            <div className="destination-experience-list">
              {activities.map((activity) => (
                <div key={activity}>
                  <CheckCircle2 size={19} />
                  <span>{activity}</span>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* PRICE AND CTA */}

        <section className="destination-booking-section">
          <div className="container destination-booking-card">

            <div>
              <span>YOUR NEXT JOURNEY STARTS HERE</span>

              <h2>
                Ready to explore {destination.name}?
              </h2>

              <p>
                Discover travel packages and start planning
                your next adventure with ROAMLY.
              </p>
            </div>

            <div className="destination-booking-action">
              <span>Indicative starting price</span>

              <strong>
                ₹
                {new Intl.NumberFormat("en-IN").format(
                  destination.price
                )}
              </strong>

              <Link
                to={`/packages?destination=${encodeURIComponent(destination.name)}`}
                className="destination-packages-btn"
              >
                Explore Packages
                <ArrowRight size={18} />
              </Link>

              <small>
                Demo pricing only. Package availability and
                final prices are subject to confirmation.
              </small>
            </div>

          </div>
        </section>

      </main>
    </>
  );
}

export default DestinationDetails;
