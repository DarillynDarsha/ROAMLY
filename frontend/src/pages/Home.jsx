import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  CalendarDays,
  Users,
  Search,
  ShieldCheck,
  Wallet,
  Compass,
  Headphones,
  Star
} from "lucide-react";

import Navbar from "../components/navigation/Navbar";
import HeroSlideshow from "../components/HeroSlideshow";

import "../styles/Home.css";

const destinations = [
  {
    name: "Kerala",
    country: "India",
    price: "₹8,999",
    image:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=900",
    tag: "Nature & Relaxation"
  },
  {
    name: "Bali",
    country: "Indonesia",
    price: "₹24,999",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900",
    tag: "Island Escape"
  },
  {
    name: "Swiss Alps",
    country: "Switzerland",
    price: "₹59,999",
    image:
      "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=900",
    tag: "Mountain Escape"
  },
  {
    name: "Maldives",
    country: "Maldives",
    price: "₹39,999",
    image:
      "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=900",
    tag: "Luxury Escape"
  }
];

const packages = [
  {
    name: "The Kerala Escape",
    location: "Munnar, Alleppey",
    duration: "5 Days / 4 Nights",
    price: "₹12,999",
    image:
      "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=900",
    rating: "4.9"
  },
  {
    name: "Bali Island Retreat",
    location: "Ubud, Bali",
    duration: "6 Days / 5 Nights",
    price: "₹32,999",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900",
    rating: "4.8"
  },
  {
    name: "Himalayan Serenity",
    location: "Manali, India",
    duration: "4 Days / 3 Nights",
    price: "₹9,999",
    image:
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900",
    rating: "4.9"
  }
];

const features = [
  {
    icon: <Compass size={25} />,
    title: "Curated Experiences",
    description:
      "Discover thoughtfully designed travel packages for memorable journeys."
  },
  {
    icon: <Wallet size={25} />,
    title: "Transparent Pricing",
    description:
      "Know exactly what your trip costs with clear and upfront price breakdowns."
  },
  {
    icon: <ShieldCheck size={25} />,
    title: "Secure Bookings",
    description:
      "Your booking requests and personal information are handled securely."
  },
  {
    icon: <Headphones size={25} />,
    title: "Dedicated Support",
    description:
      "Get assistance throughout your booking journey whenever you need it."
  }
];

function Home() {
  return (
    <>
      <Navbar />

      <main>

        {/* HERO SECTION */}

        <section className="hero">

          {/* POND RIPPLE + PHOTO TRAIL SLIDESHOW */}
          <HeroSlideshow />

          {/* DARK OVERLAY */}
          <div className="hero-overlay"></div>

          <div className="hero-content container">

            <span className="hero-eyebrow">
              YOUR NEXT JOURNEY STARTS HERE
            </span>

            <h1>
              Explore More.
              <br />
              <span>Travel Better.</span>
            </h1>

            <p>
              Discover extraordinary destinations, thoughtfully
              curated journeys and experiences worth remembering.
            </p>

            <div className="hero-actions">

              <a href="#destinations" className="hero-primary">
                Explore Destinations
                <ArrowUpRight size={18} />
              </a>

              <a href="#packages" className="hero-secondary">
                Discover Packages
              </a>

            </div>

            <div className="hero-trust">

              <div className="trust-avatars">
                <span>D</span>
                <span>A</span>
                <span>M</span>
              </div>

              <div>
                <strong>Made for meaningful journeys</strong>
                <small>Discover. Plan. Experience.</small>
              </div>

            </div>

          </div>

          <div className="hero-caption">
            <MapPin size={15} />
            <span>Discover the beauty of the world</span>
          </div>

        </section>


        {/* SEARCH SECTION */}

        <section className="search-section">

          <div className="container">

            <div className="travel-search">

              <div className="search-field">

                <MapPin size={20} />

                <div>
                  <label>Destination</label>
                  <input
                    type="text"
                    placeholder="Where do you want to go?"
                  />
                </div>

              </div>

              <div className="search-divider"></div>

              <div className="search-field">

                <CalendarDays size={20} />

                <div>
                  <label>Travel Date</label>
                  <input type="date" />
                </div>

              </div>

              <div className="search-divider"></div>

              <div className="search-field">

                <Users size={20} />

                <div>
                  <label>Travellers</label>
                  <select defaultValue="2">
                    <option value="1">1 Traveller</option>
                    <option value="2">2 Travellers</option>
                    <option value="3">3 Travellers</option>
                    <option value="4">4 Travellers</option>
                    <option value="5">5+ Travellers</option>
                  </select>
                </div>

              </div>

              <button
                className="search-button"
                onClick={() =>
                  document.getElementById("destinations")?.scrollIntoView({
                    behavior: "smooth"
                  })
                }
              >
                <Search size={19} />
                Search
              </button>

            </div>

          </div>

        </section>


        {/* DESTINATIONS */}

        <section className="section destinations-section" id="destinations">

          <div className="container">

            <div className="section-top">

              <div className="section-heading">

                <span className="section-eyebrow">
                  EXPLORE THE WORLD
                </span>

                <h2 className="section-title">
                  Find your next
                  <br />
                  <span>beautiful escape.</span>
                </h2>

                <p className="section-description">
                  From peaceful landscapes to vibrant destinations,
                  discover places that make every journey special.
                </p>

              </div>

              <a href="/destinations" className="text-link">
                View All Destinations
                <ArrowRight size={17} />
              </a>

            </div>

            <div className="destination-grid">

              {destinations.map((destination, index) => (

                <article
                  className={`destination-card destination-${index + 1}`}
                  key={destination.name}
                >

                  <img
                    src={destination.image}
                    alt={destination.name}
                    loading="lazy"
                  />

                  <div className="destination-shade"></div>

                  <span className="destination-tag">
                    {destination.tag}
                  </span>

                  <div className="destination-info">

                    <div>
                      <span>{destination.country}</span>
                      <h3>{destination.name}</h3>
                    </div>

                    <div className="destination-price">
                      <small>Starting from</small>
                      <strong>{destination.price}</strong>
                    </div>

                  </div>

                  <a
                    href="/destinations"
                    className="destination-arrow"
                    aria-label={`Explore ${destination.name}`}
                  >
                    <ArrowUpRight size={20} />
                  </a>

                </article>

              ))}

            </div>

          </div>

        </section>


        {/* FEATURED PACKAGES */}

        <section className="section packages-section" id="packages">

          <div className="container">

            <div className="section-top">

              <div className="section-heading">

                <span className="section-eyebrow">
                  TRAVEL MADE THOUGHTFUL
                </span>

                <h2 className="section-title">
                  Journeys worth
                  <br />
                  <span>looking forward to.</span>
                </h2>

                <p className="section-description">
                  Explore our featured travel experiences,
                  designed to make planning your next trip easier.
                </p>

              </div>

              <a href="/packages" className="text-link">
                Explore All Packages
                <ArrowRight size={17} />
              </a>

            </div>

            <div className="package-grid">

              {packages.map((item) => (

                <article className="package-card" key={item.name}>

                  <div className="package-image">

                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                    />

                    <span className="package-rating">
                      <Star size={13} fill="currentColor" />
                      {item.rating}
                    </span>

                  </div>

                  <div className="package-details">

                    <span className="package-location">
                      <MapPin size={14} />
                      {item.location}
                    </span>

                    <h3>{item.name}</h3>

                    <span className="package-duration">
                      <CalendarDays size={15} />
                      {item.duration}
                    </span>

                    <div className="package-bottom">

                      <div>
                        <small>Starting from / person</small>
                        <strong>{item.price}</strong>
                      </div>

                      <a
                        href="/packages"
                        className="package-arrow"
                        aria-label={`View ${item.name}`}
                      >
                        <ArrowUpRight size={19} />
                      </a>

                    </div>

                  </div>

                </article>

              ))}

            </div>

          </div>

        </section>


        {/* ABOUT / WHY ROAMLY */}

        <section className="section why-section" id="about">

          <div className="container why-container">

            <div className="why-image">

              <img
                src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200"
                alt="Beautiful mountain lake travel landscape"
                loading="lazy"
              />

              <div className="why-image-label">
                <span>THE ROAMLY WAY</span>
                <strong>Travel with purpose.</strong>
              </div>

            </div>

            <div className="why-content">

              <span className="section-eyebrow">
                WHY TRAVEL WITH ROAMLY
              </span>

              <h2 className="section-title">
                Every journey
                <br />
                deserves to be
                <br />
                <span>extraordinary.</span>
              </h2>

              <p className="section-description">
                We make discovering and planning travel experiences
                simple. Explore destinations, compare thoughtfully
                curated packages and manage your booking journey
                in one place.
              </p>

              <div className="feature-list">

                {features.map((feature) => (

                  <div className="feature-item" key={feature.title}>

                    <div className="feature-icon">
                      {feature.icon}
                    </div>

                    <div>
                      <h3>{feature.title}</h3>
                      <p>{feature.description}</p>
                    </div>

                  </div>

                ))}

              </div>

              <a href="/about" className="primary-btn">
                Discover ROAMLY
                <ArrowUpRight size={17} />
              </a>

            </div>

          </div>

        </section>


        {/* INSPIRATION */}

        <section className="inspiration-section">

          <div className="container inspiration-content">

            <span>YOUR NEXT CHAPTER AWAITS</span>

            <h2>
              The world is waiting.
              <br />
              Where will you go?
            </h2>

            <p>
              Make room for new places, fresh perspectives
              and unforgettable experiences.
            </p>

            <a href="/destinations" className="inspiration-button">
              Find Your Destination
              <ArrowUpRight size={18} />
            </a>

          </div>

        </section>


        {/* TESTIMONIALS */}

        <section className="section testimonials-section">

          <div className="container">

            <div className="section-heading centered-heading">

              <span className="section-eyebrow">
                TRAVEL STORIES
              </span>

              <h2 className="section-title">
                Experiences that
                <br />
                <span>stay with you.</span>
              </h2>

              <p className="section-description">
                Every journey creates a story worth remembering.
              </p>

            </div>

            <div className="testimonial-grid">

              <article className="testimonial-card">

                <div className="testimonial-stars">
                  ★★★★★
                </div>

                <p>
                  "The entire booking experience was straightforward.
                  I could explore packages and understand the pricing
                  before submitting my trip request."
                </p>

                <div className="testimonial-author">
                  <div className="author-avatar">A</div>
                  <div>
                    <strong>Aditya Sharma</strong>
                    <span>Kerala Traveller</span>
                  </div>
                </div>

              </article>

              <article className="testimonial-card">

                <div className="testimonial-stars">
                  ★★★★★
                </div>

                <p>
                  "Loved how easy it was to discover destinations
                  and compare different travel experiences.
                  The booking details were clear and organized."
                </p>

                <div className="testimonial-author">
                  <div className="author-avatar">S</div>
                  <div>
                    <strong>Sarah Thomas</strong>
                    <span>Bali Traveller</span>
                  </div>
                </div>

              </article>

              <article className="testimonial-card">

                <div className="testimonial-stars">
                  ★★★★★
                </div>

                <p>
                  "A simple and pleasant way to plan a trip.
                  Everything from destination discovery to
                  booking status was easy to understand."
                </p>

                <div className="testimonial-author">
                  <div className="author-avatar">R</div>
                  <div>
                    <strong>Rahul Mehta</strong>
                    <span>Manali Traveller</span>
                  </div>
                </div>

              </article>

            </div>

          </div>

        </section>


        {/* NEWSLETTER */}

        <section className="newsletter-section" id="contact">

          <div className="container newsletter-container">

            <div>
              <span className="section-eyebrow">
                STAY INSPIRED
              </span>

              <h2>
                A little inspiration
                <br />
                for your next journey.
              </h2>

              <p>
                Get travel ideas and destination inspiration
                delivered to your inbox.
              </p>
            </div>

            <form
              className="newsletter-form"
              onSubmit={(event) => event.preventDefault()}
            >

              <input
                type="email"
                placeholder="Enter your email address"
                aria-label="Email address"
                required
              />

              <button type="submit">
                Subscribe
                <ArrowRight size={17} />
              </button>

              <small>
                Travel inspiration, thoughtfully delivered.
              </small>

            </form>

          </div>

        </section>

      </main>

    </>
  );
}

export default Home;