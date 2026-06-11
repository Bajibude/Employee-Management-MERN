# MongoDB & Mongoose Employee Management Application

A clean and modern backend application built with **Node.js**, **Express**, **MongoDB**, and **Mongoose** to manage employee records. It serves a static frontend interface and exposes RESTful API endpoints for CRUD operations on employee resources.

## Features

- **Database Connection**: Robust connection handling to MongoDB using Mongoose.
- **RESTful API**: Endpoints for handling employee data (Create, Read, Update, Delete).
- **Static Frontend**: Pre-configured frontend dashboard served directly from the `public` directory.
- **Environment Variables**: Managed configuration using `.env` file via `dotenv`.
- **Hot Reloading**: Integrated development server setup using `nodemon`.

---

## Project Structure

```text
MongoDb-Mongoose-App/
├── config/             # Database connection configuration
│   └── db.js
├── controller/         # Request handling logic
├── models/             # Mongoose schemas & models
├── public/             # Static frontend files (HTML, CSS, JS)
├── routes/             # Express route declarations
│   └── employeeRoutes.js
├── .env                # Local environment variables
├── Server.js           # Main application entry point
├── package.json        # Dependencies and scripts
└── README.md           # Project documentation
```

---

## Prerequisites

Ensure you have the following installed on your system:
- [Node.js](https://nodejs.org/) (v16 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (Local instance or MongoDB Atlas URI)

---

## Getting Started

### 1. Installation

Clone the repository or navigate to the project directory and install the required dependencies:

```bash
npm install
```

### 2. Configuration

Create or update the `.env` file in the root of the project with your port and MongoDB Connection URI:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/employee_db
```

### 3. Running the Application

#### Development Mode (with Nodemon)
To start the server with hot-reloading enabled:

```bash
npm run dev
```

#### Production Mode
To start the server normally:

```bash
npm start
```

Once started, open your browser and navigate to `http://localhost:5000` (or your configured port) to access the application dashboard.
