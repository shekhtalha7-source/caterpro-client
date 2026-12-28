# 🍽️ CaterPro – Catering Service Management Platform

<p align="center">
  <strong>Delicious Moments, Together</strong>
</p>

<p align="center">
  A modern, full-stack catering service management platform designed to connect customers with catering managers and simplify catering business operations.
</p>

---

## 🌐 Live Demo

- **Frontend:** [CaterPro Website](https://caterpro-client-wine.vercel.app)
- **Backend API:** [CaterPro API](https://caterpro-server-mu.vercel.app)
- **API Health Check:** [Check Server Status](https://caterpro-server-mu.vercel.app/health)

---

## 📖 About The Project

CaterPro is a full-stack catering service management platform that makes it easier for customers to discover catering packages, book services, and manage their events.

It also provides dedicated dashboards for catering managers and administrators to manage packages, menus, customer bookings, payments, users, and other platform activities.

The platform supports three different user roles:

- **Customer:** Browse packages, make bookings, manage favorites, and track payments.
- **Catering Manager:** Manage catering packages, menus, booking requests, and events.
- **Admin:** Manage users, approve catering managers, manage categories, and monitor platform activities.

---

## ✨ Key Features

### 👤 Authentication & Authorization
- User registration and login.
- Role-based access control.
- Customer, Catering Manager, and Admin roles.
- Secure password hashing.
- Better Auth integration.
- Manager approval system.
- Account activation and suspension management.

### 🧑‍🍳 Customer Features
- Browse catering packages.
- View package details and menus.
- Book catering services.
- Manage personal bookings.
- Cancel eligible pending bookings.
- Add and manage favorite packages.
- View payment information.
- Submit reviews.

### 🏢 Catering Manager Features
- Manager dashboard.
- Create and manage catering packages.
- Manage menus.
- View customer booking requests.
- Accept or reject booking requests.
- Manage confirmed bookings.
- Manage catering events.

### 🛡️ Admin Features
- Admin dashboard.
- Manage users.
- Create and manage administrators through secure registration.
- Approve or reject catering manager applications.
- Activate or suspend accounts.
- Manage catering categories.
- Monitor platform activities.

### 💳 Payment System
- SSLCommerz integration.
- Stripe Checkout integration.
- Secure payment verification.
- Payment status management.
- Payment activity tracking.
- BDT currency support.

### 🎨 User Interface
- Responsive design.
- Role-based dashboards.
- Reusable dashboard layout.
- Collapsible role-based sidebar.
- Modern navigation system.
- Interactive forms and dialogs.
- Mobile-friendly interface.

---

## 🛠️ Technology Stack

### Frontend
| Technology | Purpose |
|---|---|
| Next.js 16 | React framework |
| React 19 | UI library |
| TypeScript | Type safety |
| Tailwind CSS v4 | Styling |
| Shadcn UI | UI components |
| Better Auth | Authentication |
| Lucide Icons | Icons |

### Backend
| Technology | Purpose |
|---|---|
| Node.js | Runtime environment |
| Express.js 5 | Backend framework |
| TypeScript | Type safety |
| MongoDB | Database |
| Better Auth | Authentication integration |
| JWT | Token-based authentication |
| Bcrypt | Password hashing |
| Stripe | Payment integration |
| SSLCommerz | Payment gateway |
| Resend | Email service |

### Deployment & Tools
- Vercel
- MongoDB Atlas
- Git & GitHub
- VS Code
- npm

---

## 🏗️ Project Architecture

CaterPro follows a separate frontend and backend architecture.

```text
CaterPro/
│
├── caterpro-client/
│   ├── app/
│   │   ├── admin/
│   │   ├── customer/
│   │   ├── manager/
│   │   ├── login/
│   │   ├── register/
│   │   └── components/
│   │
│   ├── components/
│   ├── lib/
│   ├── public/
│   └── package.json
│
└── caterpro-server/
    ├── src/
    │   ├── config/
    │   ├── middlewares/
    │   ├── modules/
    │   ├── routes/
    │   ├── utils/
    │   └── app.ts
    │
    └── package.json
```

---

## 🚀 Getting Started

Follow these instructions to run CaterPro locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Frontend Setup

```bash
cd caterpro-client
npm install
```

Create a `.env` file in the frontend root directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

Frontend will run at:

```text
http://localhost:3000
```

### 3. Backend Setup

Open another terminal:

```bash
cd caterpro-server
npm install
```

Create a `.env` file in the backend root directory.

Configure the required environment variables:

```env
NODE_ENV=development
PORT=5000

CLIENT_URL=http://localhost:3000

MONGODB_URI=your_mongodb_connection_string
DB_NAME=caterpro

JWT_SECRET=your_jwt_secret

BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:5000

ADMIN_SIGNUP_CODE=your_admin_signup_code

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=your_verified_sender_email
```

**Important:** Never commit `.env` files or expose secret keys in GitHub.

Start the backend:

```bash
npm run dev
```

Backend will run at:

```text
http://localhost:5000
```

---

## 🔐 User Roles & Permissions

| Feature | Customer | Manager | Admin |
|---|:---:|:---:|:---:|
| Browse Packages | ✅ | ✅ | ✅ |
| Create Bookings | ✅ | ❌ | ❌ |
| Manage Packages | ❌ | ✅ | ❌ |
| Manage Menus | ❌ | ✅ | ❌ |
| Manage Booking Requests | ❌ | ✅ | ❌ |
| Manage Users | ❌ | ❌ | ✅ |
| Approve Managers | ❌ | ❌ | ✅ |
| Manage Categories | ❌ | ❌ | ✅ |
| View Activities | ❌ | ❌ | ✅ |
| Manage Payments | Own | ❌ | Admin access as implemented |

---

## 📁 Main Application Modules

- Authentication
- Users
- Categories
- Packages
- Menus
- Bookings
- Favorites
- Payments
- Reviews
- Activities
- Events

---

## 📱 Responsive Design

CaterPro is designed to provide a consistent experience across:

- Desktop computers
- Laptops
- Tablets
- Mobile devices

---

## 🔒 Security

CaterPro includes several security measures:

- Password hashing using Bcrypt.
- Role-based authorization.
- Protected API routes.
- Better Auth session integration.
- Secure authentication cookies.
- Input validation.
- Payment verification.
- Manager approval restrictions.
- Account suspension controls.
- Environment-based secret management.

---

## 🌍 Deployment

CaterPro uses Vercel for deployment and MongoDB Atlas for database hosting.

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Vercel |
| Database | MongoDB Atlas |
| Source Control | GitHub |

---

## 👨‍💻 Author

**CaterPro Development Project**

Full-stack web application built with Next.js, TypeScript, Express.js, and MongoDB.

---

## 📄 License

This project is developed for educational and portfolio purposes.

---

<p align="center">
  <strong>🍽️ CaterPro – Delicious Moments, Together.</strong>
</p>