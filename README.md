# skillBridge
# SkillBridge — Online Learning & Course Management Platform

**SkillBridge** is a full-stack online learning platform where students can discover courses, enroll in free or paid courses, make online payments, and access course content. Instructors can create and manage courses, while administrators oversee the platform.

The project was developed as a role-based learning management system using Next.js, Node.js, Express.js, MongoDB, and SSLCommerz sandbox payment integration.

## Live Demo

- **Frontend:** [ADD DEPLOYED FRONTEND URL]
- **Backend API:** [ADD DEPLOYED BACKEND URL]
- **GitHub Repository:** https://github.com/bishwajit1965/SkillBridge

> Deployment links will be added after deployment.

## User Roles

SkillBridge supports three distinct roles with separate dashboards and role-based access.

| Role | Responsibilities |
|---|---|
| **Admin** | Oversees platform operations and manages the platform's users and activities. |
| **Instructor** | Creates, publishes, and manages courses and monitors student enrollments. |
| **Student** | Explores courses, enrolls in free or paid courses, makes payments, and accesses enrolled course content. |

Each role has its own dashboard and access permissions.

## Key Features

### Authentication & Authorization
- Email and password registration and login.
- Google OAuth authentication.
- JWT-based authentication.
- Role-based access control for Admin, Instructor, and Student.
- Protected frontend routes and backend API endpoints.
- Separate role-specific dashboards.

### Course Management
- Instructors can create and manage courses.
- Courses include descriptions, categories, difficulty levels, language, duration, and pricing.
- Support for free and paid courses.
- Published courses are available for students to explore.
- Course details and learning content are available through the course interface.

### Enrollment
- Students can enroll in available courses.
- Enrollment records are stored in MongoDB.
- Duplicate enrollment protection prevents repeated enrollment in the same course.
- Students can view their enrolled courses through the dashboard.
- Enrolled students can access their course content according to enrollment and payment status.

### Online Payment
- Integrated **SSLCommerz Sandbox** for online payments.
- Students can pay for paid courses through the payment gateway.
- Payment information is stored in MongoDB.
- The backend verifies payment transactions with the gateway before confirming successful payment.
- Successful payments are recorded with payment status and gateway validation information.
- Successful payments are associated with the corresponding course enrollment.

### Dashboards
- Separate dashboards for Admin, Instructor, and Student.
- Role-specific navigation and functionality.
- Instructors manage their courses and view enrollment information.
- Students access their enrolled courses and learning content.
- Administrators access platform management functionality.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, MongoDB Atlas |
| Authentication | JWT, Google OAuth |
| Payment Gateway | SSLCommerz Sandbox |
| API | REST API |
| Version Control | Git, GitHub |

## Project Structure

The project uses a single Git repository containing the frontend and backend applications.

```text
SkillBridge/
├── client/       # Next.js frontend application
├── server/       # Node.js and Express backend application
└── README.md
```

## Application Workflow

1. A user registers or signs in using email/password or Google authentication.
2. The backend authenticates the user and identifies their role.
3. The user is redirected to the appropriate role-based dashboard.
4. Students browse available courses and view course details.
5. Students enroll in free courses directly or proceed to payment for paid courses.
6. For paid courses, the backend verifies the SSLCommerz transaction before confirming the payment and enrollment.
7. Enrolled students access their courses and learning content.
8. Instructors manage courses, while administrators oversee platform operations.

## Payment Verification

SkillBridge uses SSLCommerz Sandbox to demonstrate an online payment workflow.

The payment process is designed around server-side verification:

1. The student initiates payment for a paid course.
2. The backend creates the payment request.
3. The student completes the transaction through SSLCommerz Sandbox.
4. The backend receives the gateway response.
5. The backend validates the transaction with SSLCommerz.
6. A successful, verified transaction is recorded in the database.
7. The corresponding enrollment is confirmed.

**Important:** This project uses sandbox transactions for demonstration and assessment purposes. No real money is charged.

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB database or MongoDB Atlas account
- Git
- SSLCommerz Sandbox credentials
- Google OAuth credentials for Google authentication

### 1. Clone the repository

```bash
git clone https://github.com/bishwajit1965/SkillBridge.git
cd SkillBridge
```

### 2. Set up the backend

```bash
cd server
npm install
```

Create a `.env` file in the server directory and configure the required environment variables.

### 3. Set up the frontend

```bash
cd ../client
npm install
```

Create a `.env.local` file in the client directory and configure the frontend environment variables.

### 4. Configure environment variables

Configure the actual variable names used by the application.

**Backend configuration should include:**
- MongoDB connection string.
- JWT secret and token configuration.
- Google OAuth client credentials.
- SSLCommerz Sandbox credentials.
- Frontend/client URL.
- Backend/server port and other required application settings.

**Frontend configuration should include:**
- Backend API base URL.
- Google OAuth client configuration, if required by the frontend implementation.

Never commit actual secrets, passwords, OAuth credentials, or payment gateway credentials to GitHub. Use environment files locally and configure production environment variables through the deployment provider.

### 5. Run the applications

Start the backend and frontend in separate terminals using the development scripts defined in their respective `package.json` files.

```bash
# Backend terminal
cd server
npm run dev
```

```bash
# Frontend terminal
cd client
npm run dev
```

If the package scripts use different names, follow the scripts defined in the respective `package.json` files.

## Environment & Security

- Sensitive credentials are kept in environment variables.
- Authentication and authorization are enforced by the backend.
- Private API access requires valid authentication.
- Role-based permissions restrict access to protected functionality.
- Payment confirmation depends on backend-side gateway verification.
- Database records are used to maintain users, courses, enrollments, and payments.

**JWT storage decision:** [REPLACE WITH THE ACTUAL TOKEN STORAGE METHOD USED IN THIS PROJECT AND EXPLAIN WHY IT WAS CHOSEN.]

## Demo Accounts

The following accounts represent the three application roles.

| Role | Demo account |
|---|---|
| Admin | `webdevpro.66@gmail.com` |
| Instructor | `bishwajit91266@gmail.com` |
| Student | `graphic.tech.pro@gmail.com` |

**Admin password:** [ADD DEMO ADMIN PASSWORD]

For security, share demo passwords only with authorized reviewers. Do not publish production credentials or private secrets.

## Current Demo Data

The assessment database contains four published courses:

| Course | Level | Price |
|---|---|---:|
| JavaScript Fundamentals | Beginner | Free |
| Node.js Backend Development | Beginner | ৳1,000 |
| React.js Masterclass | Intermediate | ৳1,500 |
| Full-Stack MERN Development | Advanced | ৳2,500 |

The student demo account has enrolled in all four courses. The three paid-course transactions were successfully processed and verified using SSLCommerz Sandbox.

## Design & Technical Decisions

### Role-Based Architecture

A single platform serves three different user roles. Role-based access control keeps each role's dashboard and permissions separate while allowing the application to share common backend services and data models.

### Server-Side Payment Verification

Payment confirmation is handled by the backend rather than trusting the frontend response. The backend verifies the transaction with SSLCommerz before recording a successful payment and confirming enrollment. This prevents a client-side success message alone from being treated as proof of payment.

### MongoDB

MongoDB provides a flexible document-oriented database for managing users, courses, enrollments, and payment records.

## Future Improvements

Potential improvements include:
- Expanded payment failure, cancellation, and retry handling.
- More detailed student payment history and administrative payment reporting.
- Additional learning progress and analytics features.
- Course reviews, ratings, and learner feedback.
- Email notifications for important enrollment and payment events.

## Author

**Bishwajit Paul**

Full-Stack Developer

- **GitHub:** https://github.com/bishwajit1965
- **Portfolio:** https://portfolio-h5k5.vercel.app

---

*SkillBridge — Learn, Teach, and Grow.*