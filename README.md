# ROAMLY – Explore More. Travel Better.

ROAMLY is a full-stack travel booking application that allows customers to explore travel destinations, browse packages, submit booking requests, and manage their trips. It also provides an admin dashboard to manage destinations, packages, customers, and bookings.

## Live Demo

- **Frontend:** https://roamly-ashen.vercel.app/
- **Backend API:** https://roamly-backend-kpit.onrender.com
- **GitHub Repository:** https://github.com/DarillynDarsha/ROAMLY

## Project Overview

ROAMLY provides a travel booking platform with separate experiences for customers and administrators.

Customers can explore destinations, compare travel packages, select transportation options, enter traveller details, and submit booking requests.

Administrators can manage travel destinations, packages, customer information, and booking requests through a dedicated dashboard.

## Key Features

### Customer Features
- User registration and login.
- Secure authentication using JWT.
- Browse travel destinations and packages.
- View detailed package information, inclusions, and exclusions.
- Select transportation options.
- Enter traveller details and identification proof types.
- View estimated booking costs.
- Submit and track booking requests.
- View booking details and confirmation information.
- Cancel bookings.

### Admin Features
- Dedicated admin dashboard.
- Dashboard statistics.
- Manage travel destinations.
- Manage destination places.
- Add, update, and manage travel packages.
- View registered customers.
- View and manage customer bookings.
- Confirm or reject booking requests.
- Update booking statuses.

### Additional Features
- Role-based access control.
- Responsive user interface.
- Demo payment flow.
- Booking reference generation.
- Booking history and details.
- Backend data persistence using MySQL-compatible TiDB Cloud.

## Technology Stack

### Frontend
- React 19
- Vite
- JavaScript
- React Router
- Axios
- Lucide React
- CSS

### Backend
- Java 21
- Spring Boot 4.2.0
- Spring Security
- Spring Data JPA
- Hibernate
- JWT Authentication
- Maven
- Docker

### Database
- TiDB Cloud (MySQL-compatible database)

### Deployment
- Vercel – Frontend hosting
- Render – Backend hosting
- TiDB Cloud – Database hosting
- GitHub – Source code management

## Application Architecture

ROAMLY follows a frontend-backend architecture.

1. The React frontend provides the customer and admin interfaces.
2. Axios communicates with the Spring Boot REST API.
3. Spring Security and JWT handle authentication and authorization.
4. Spring Data JPA and Hibernate manage database operations.
5. The database stores user, destination, package, and booking information.

## Project Structure

```text
ROAMLY/
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/roamly/backend/
│   │   │   │   ├── config/
│   │   │   │   ├── controller/
│   │   │   │   ├── dto/
│   │   │   │   ├── entity/
│   │   │   │   ├── exception/
│   │   │   │   ├── repository/
│   │   │   │   └── service/
│   │   │   │
│   │   │   └── resources/
│   │   │       ├── data/
│   │   │       ├── application.properties
│   │   │       └── application-prod.properties
│   │   │
│   │   └── test/
│   ├── Dockerfile
│   └── pom.xml
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   │
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## Booking Workflow

1. Customer registers or logs in.
2. Customer explores available destinations and packages.
3. Customer selects a travel package.
4. Customer chooses transportation and departure details.
5. Customer enters traveller information.
6. The application calculates the estimated booking cost.
7. Customer submits the booking request.
8. Admin reviews the booking request.
9. Admin confirms or rejects the request.
10. Customer can track the booking status.

## Getting Started

### Prerequisites

Install the following before running the application locally:

- Java 21
- Node.js and npm
- MySQL-compatible database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/DarillynDarsha/ROAMLY.git
```

```bash
cd ROAMLY
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Configure the database connection and required application settings in `application.properties`.

Run the backend:

```bash
.\mvnw spring-boot:run
```

The backend will start at:

```text
http://localhost:8080
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the frontend directory and configure the backend API URL:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

## Environment Configuration

The application requires environment-specific configuration for database connectivity, authentication, and API communication.

- Configure database credentials in the backend environment.
- Configure JWT settings securely.
- Set the frontend API base URL using `VITE_API_BASE_URL`.
- Never commit passwords, API keys, database credentials, or other sensitive configuration values to GitHub.

## Deployment

- **Frontend:** Deployed on Vercel.
- **Backend:** Deployed on Render using Docker.
- **Database:** Hosted on TiDB Cloud.

## Learning Outcomes

Through this project, I gained practical experience in:

- Full-stack application development.
- Building REST APIs using Spring Boot.
- Frontend development using React.
- Authentication and role-based authorization.
- Database integration using Spring Data JPA.
- Managing relational data and entity relationships.
- Connecting frontend and backend applications.
- Docker-based backend deployment.
- Deploying applications using Vercel and Render.

## Author

**Darillyn Darsha S.**

B.Tech Information Technology  
SRM Valliammai Engineering College

**GitHub:** https://github.com/DarillynDarsha
