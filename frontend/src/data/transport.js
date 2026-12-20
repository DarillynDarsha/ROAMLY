// ============================================
// ROAMLY - TRANSPORT CONFIGURATION
// Route-based illustrative demo fare calculator
// ============================================

// ============================================
// DEPARTURE CITIES
// ============================================

export const departureCities = [
  {
    id: "chennai",
    name: "Chennai",
    state: "Tamil Nadu",
    airport: "Chennai International Airport",
    railwayStation: "Chennai Central",
    latitude: 13.0827,
    longitude: 80.2707,
  },
  {
    id: "madurai",
    name: "Madurai",
    state: "Tamil Nadu",
    airport: "Madurai Airport",
    railwayStation: "Madurai Junction",
    latitude: 9.9252,
    longitude: 78.1198,
  },
  {
    id: "coimbatore",
    name: "Coimbatore",
    state: "Tamil Nadu",
    airport: "Coimbatore International Airport",
    railwayStation: "Coimbatore Junction",
    latitude: 11.0168,
    longitude: 76.9558,
  },
  {
    id: "kochi",
    name: "Kochi",
    state: "Kerala",
    airport: "Cochin International Airport",
    railwayStation: "Ernakulam Junction",
    latitude: 9.9312,
    longitude: 76.2673,
  },
  {
    id: "trivandrum",
    name: "Trivandrum",
    state: "Kerala",
    airport: "Trivandrum International Airport",
    railwayStation: "Thiruvananthapuram Central",
    latitude: 8.5241,
    longitude: 76.9366,
  },
  {
    id: "bangalore",
    name: "Bangalore",
    state: "Karnataka",
    airport: "Kempegowda International Airport",
    railwayStation: "KSR Bengaluru City Junction",
    latitude: 12.9716,
    longitude: 77.5946,
  },
  {
    id: "hyderabad",
    name: "Hyderabad",
    state: "Telangana",
    airport: "Rajiv Gandhi International Airport",
    railwayStation: "Secunderabad Junction",
    latitude: 17.385,
    longitude: 78.4867,
  },
  {
    id: "mumbai",
    name: "Mumbai",
    state: "Maharashtra",
    airport: "Chhatrapati Shivaji Maharaj International Airport",
    railwayStation: "Mumbai CSMT",
    latitude: 19.076,
    longitude: 72.8777,
  },
  {
    id: "delhi",
    name: "Delhi",
    state: "Delhi",
    airport: "Indira Gandhi International Airport",
    railwayStation: "New Delhi Railway Station",
    latitude: 28.6139,
    longitude: 77.209,
  },
  {
    id: "kolkata",
    name: "Kolkata",
    state: "West Bengal",
    airport: "Netaji Subhas Chandra Bose International Airport",
    railwayStation: "Howrah Junction",
    latitude: 22.5726,
    longitude: 88.3639,
  },
  {
    id: "pune",
    name: "Pune",
    state: "Maharashtra",
    airport: "Pune Airport",
    railwayStation: "Pune Junction",
    latitude: 18.5204,
    longitude: 73.8567,
  },
  {
    id: "visakhapatnam",
    name: "Visakhapatnam",
    state: "Andhra Pradesh",
    airport: "Visakhapatnam International Airport",
    railwayStation: "Visakhapatnam Junction",
    latitude: 17.6868,
    longitude: 83.2185,
  },
];

// ============================================
// TRANSPORT TYPES
// ============================================

export const transportTypes = {
  FLIGHT: {
    id: "flight",
    name: "Flight",
    description: "Travel by air",
    icon: "Plane",
  },

  TRAIN: {
    id: "train",
    name: "Train",
    description: "Travel by railway",
    icon: "Train",
  },

  BUS: {
    id: "bus",
    name: "Bus",
    description: "Intercity bus travel",
    icon: "Bus",
  },

  CAB: {
    id: "cab",
    name: "Private Cab",
    description: "Private road transportation",
    icon: "Car",
  },
};

// ============================================
// DOMESTIC TRANSPORT RULES
// ============================================

const domesticTransport = {
  "kerala-backwater-escape": [
    "flight",
    "train",
    "bus",
    "cab",
  ],

  "manali-mountain-adventure": [
    "flight",
    "train",
    "bus",
    "cab",
  ],

  "goa-coastal-retreat": [
    "flight",
    "train",
    "bus",
    "cab",
  ],

  "jaipur-royal-heritage": [
    "flight",
    "train",
    "bus",
    "cab",
  ],

  "ooty-hill-station-retreat": [
    "train",
    "bus",
    "cab",
  ],

  "andaman-island-discovery": [
    "flight",
  ],

  "varanasi-spiritual-trail": [
    "flight",
    "train",
    "bus",
  ],
};

// ============================================
// INTERNATIONAL TRANSPORT RULES
// ============================================

const internationalTransport = {
  "bali-tropical-discovery": ["flight"],

  "dubai-city-experience": ["flight"],

  "singapore-city-discovery": ["flight"],

  "thailand-tropical-escape": ["flight"],

  "japan-cherry-blossom-trail": ["flight"],

  "south-korea-city-trail": ["flight"],

  "swiss-alps-explorer": ["flight"],

  "paris-romantic-journey": ["flight"],

  "italy-art-and-coast": ["flight"],

  "london-cultural-explorer": ["flight"],

  "greece-island-escape": ["flight"],

  "amsterdam-canal-discovery": ["flight"],

  "spain-mediterranean-journey": ["flight"],

  "abu-dhabi-cultural-escape": ["flight"],

  "oman-desert-and-coast": ["flight"],

  "qatar-modern-city-break": ["flight"],

  "maldives-island-retreat": ["flight"],

  "australia-coastal-discovery": ["flight"],

  "new-zealand-nature-expedition": ["flight"],
};

// ============================================
// DESTINATION COORDINATES
// Approximate destination reference points
// ============================================

const destinationCoordinates = {
  // Domestic destinations

  "kerala-backwater-escape": [9.4981, 76.3388],

  "manali-mountain-adventure": [32.2396, 77.1887],

  "goa-coastal-retreat": [15.2993, 74.124],

  "jaipur-royal-heritage": [26.9124, 75.7873],

  "ooty-hill-station-retreat": [11.4102, 76.695],

  "andaman-island-discovery": [11.6234, 92.7265],

  "varanasi-spiritual-trail": [25.3176, 82.9739],

  // International destinations

  "bali-tropical-discovery": [-8.4095, 115.1889],

  "dubai-city-experience": [25.2048, 55.2708],

  "singapore-city-discovery": [1.3521, 103.8198],

  "thailand-tropical-escape": [7.8804, 98.3923],

  "japan-cherry-blossom-trail": [35.6762, 139.6503],

  "south-korea-city-trail": [37.5665, 126.978],

  "swiss-alps-explorer": [46.6863, 7.8632],

  "paris-romantic-journey": [48.8566, 2.3522],

  "italy-art-and-coast": [41.9028, 12.4964],

  "london-cultural-explorer": [51.5072, -0.1276],

  "greece-island-escape": [36.3932, 25.4615],

  "amsterdam-canal-discovery": [52.3676, 4.9041],

  "spain-mediterranean-journey": [41.3874, 2.1686],

  "abu-dhabi-cultural-escape": [24.4539, 54.3773],

  "oman-desert-and-coast": [23.588, 58.3829],

  "qatar-modern-city-break": [25.2854, 51.531],

  "maldives-island-retreat": [4.1755, 73.5093],

  "australia-coastal-discovery": [-33.8688, 151.2093],

  "new-zealand-nature-expedition": [-45.0312, 168.6626],
};

// ============================================
// GET TRANSPORT OPTIONS
// ============================================

export const getTransportOptions = (packageItem) => {
  if (!packageItem) {
    return [];
  }

  const availableModes =
    domesticTransport[packageItem.slug] ||
    internationalTransport[packageItem.slug] ||
    [];

  return availableModes
    .map((mode) => transportTypes[mode.toUpperCase()])
    .filter(Boolean);
};

// ============================================
// GET DEPARTURE CITY
// ============================================

export const getDepartureCity = (cityId) => {
  return (
    departureCities.find(
      (city) => city.id === cityId
    ) || null
  );
};

// ============================================
// DISTANCE CALCULATION
// HAVERSINE FORMULA
// ============================================

const calculateDistance = (
  originLatitude,
  originLongitude,
  destinationLatitude,
  destinationLongitude
) => {
  const earthRadius = 6371;

  const toRadians = (degrees) =>
    (degrees * Math.PI) / 180;

  const latitudeDifference = toRadians(
    destinationLatitude - originLatitude
  );

  const longitudeDifference = toRadians(
    destinationLongitude - originLongitude
  );

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(toRadians(originLatitude)) *
      Math.cos(toRadians(destinationLatitude)) *
      Math.sin(longitudeDifference / 2) ** 2;

  const centralAngle =
    2 *
    Math.atan2(
      Math.sqrt(a),
      Math.sqrt(1 - a)
    );

  return earthRadius * centralAngle;
};

// ============================================
// FARE CONFIGURATION
// Illustrative estimates in INR
// ============================================

const fareRates = {
  flight: {
    domestic: {
      base: 2500,
      perKm: 5.5,
      minimum: 3500,
    },

    international: {
      base: 8500,
      perKm: 5.8,
      minimum: 14000,
    },

    distanceMultiplier: 1.12,
  },

  train: {
    base: 300,
    perKm: 1.25,
    minimum: 450,
    distanceMultiplier: 1.4,
  },

  bus: {
    base: 250,
    perKm: 1.45,
    minimum: 400,
    distanceMultiplier: 1.3,
  },

  cab: {
    base: 1800,
    perKm: 14,
    minimum: 2500,
    distanceMultiplier: 1.35,
  },
};

// ============================================
// FARE ROUNDING
// ============================================

const roundFare = (amount) => {
  return Math.ceil(amount / 50) * 50;
};

// ============================================
// GET TRANSPORT FARE
// ============================================

export const getTransportFare = ({
  packageSlug,
  departureCity,
  transportMode,
  travellers = 1,
}) => {
  const city = getDepartureCity(departureCity);

  const destination =
    destinationCoordinates[packageSlug];

  if (!city) {
    return {
      amount: null,
      status: "invalid_departure_city",
      message: "Please select a valid departure city.",
    };
  }

  if (!destination) {
    return {
      amount: null,
      status: "destination_not_configured",
      message: "Destination fare configuration is unavailable.",
    };
  }

  const allowedModes =
    domesticTransport[packageSlug] ||
    internationalTransport[packageSlug] ||
    [];

  if (!allowedModes.includes(transportMode)) {
    return {
      packageSlug,
      departureCity,
      transportMode,
      amount: null,
      currency: "INR",
      status: "transport_not_available",
      message:
        "This transportation mode is not available for this package.",
    };
  }

  const distance = calculateDistance(
    city.latitude,
    city.longitude,
    destination[0],
    destination[1]
  );

  const isInternational =
    Boolean(internationalTransport[packageSlug]);

  let fare = 0;

  let distanceUsed = distance;

  // ------------------------------------------
  // FLIGHT FARE
  // ------------------------------------------

  if (transportMode === "flight") {
    const config = isInternational
      ? fareRates.flight.international
      : fareRates.flight.domestic;

    distanceUsed =
      distance * fareRates.flight.distanceMultiplier;

    fare = Math.max(
      config.minimum,
      config.base + distanceUsed * config.perKm
    );
  }

  // ------------------------------------------
  // TRAIN FARE
  // ------------------------------------------

  else if (transportMode === "train") {
    distanceUsed =
      distance * fareRates.train.distanceMultiplier;

    fare = Math.max(
      fareRates.train.minimum,
      fareRates.train.base +
        distanceUsed * fareRates.train.perKm
    );
  }

  // ------------------------------------------
  // BUS FARE
  // ------------------------------------------

  else if (transportMode === "bus") {
    distanceUsed =
      distance * fareRates.bus.distanceMultiplier;

    fare = Math.max(
      fareRates.bus.minimum,
      fareRates.bus.base +
        distanceUsed * fareRates.bus.perKm
    );
  }

  // ------------------------------------------
  // CAB FARE
  // ------------------------------------------

  else if (transportMode === "cab") {
    distanceUsed =
      distance * fareRates.cab.distanceMultiplier;

    // Private cab fare is estimated per vehicle.
    // Divide among selected travellers to calculate
    // the estimated per-person share.

    const vehicleFare = Math.max(
      fareRates.cab.minimum,
      fareRates.cab.base +
        distanceUsed * fareRates.cab.perKm
    );

    fare =
      vehicleFare / Math.max(1, travellers);
  }

  else {
    return {
      packageSlug,
      departureCity,
      transportMode,
      amount: null,
      currency: "INR",
      status: "unsupported_transport",
      message: "Transport fare is not configured.",
    };
  }

  const amount = roundFare(fare);

  return {
    packageSlug,
    departureCity,
    transportMode,
    distanceKm: Math.round(distance),
    estimatedRouteDistanceKm: Math.round(distanceUsed),
    amount,
    currency: "INR",
    pricingUnit: "per_person",
    status: "estimated",
    isDemoEstimate: true,
    message:
      "Illustrative route-based fare estimate. Not a live ticket price or confirmed availability.",
  };
};