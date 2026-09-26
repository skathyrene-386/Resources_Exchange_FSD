# Resource Exchange System (ResourceX)

A complete, clean, academic-grade **MERN Stack** (MongoDB, Express, React, Node.js) web application designed for students and campus peers to list, discover, manage, and exchange academic resources (such as textbooks, study notes, electronics, and lab equipment).

Built strictly according to faculty requirements with clean separation of concerns, robust backend and frontend form validation, session-based authentication (`express-session` + `connect-mongo`), RESTful APIs, and full CRUD operations.

---

## 📋 Faculty Requirements vs Implementation

| Faculty Requirement | Our Implementation | Where to Observe |
| :--- | :--- | :--- |
| **CRUD Operations** | Complete Resource Lifecycle (Create, Read, Update, Delete) | `POST /api/resources`, `GET /api/resources`, `PUT /api/resources/:id`, `DELETE /api/resources/:id` |
| **Form Validation** | Client-side & Server-side input validation | Auth forms, Resource listing forms, Exchange request modal |
| **Authentication** | Secure password hashing (`bcryptjs`) & Registration/Login | `POST /api/auth/register`, `POST /api/auth/login` |
| **Sessions** | Server-managed session cookies (`express-session` + `connect-mongo`) | Session stored in MongoDB, cookie `connect.sid`, `GET /api/auth/me` |
| **MongoDB** | 3 Collections: `User`, `Resource`, `ExchangeRequest` | Mongoose schemas in `server/models/` |
| **REST APIs** | Standard Express/Node RESTful JSON endpoints | `server/routes/` & `server/controllers/` |
| **React UI** | Clean, responsive SPA (Vite + React Router) | Dashboard, Resource Cards, Request Management, Detail views |
| **MERN Architecture** | Decoupled client and server directories | Separate `client/` and `server/` structures |
| **Error Handling** | Structured HTTP codes (400, 401, 403, 404, 500) & user alerts | Centralized error middleware & React alert banners |

---

## 👥 6-Member Team Contribution & Responsibilities

| Role | Member | Key Responsibilities & Deliverables |
| :--- | :--- | :--- |
| **Member 1 (Lead)** | **You** | **Authentication + Sessions + Architecture Integration**<br>• `User` model with bcrypt hashing<br>• Session configuration with `express-session` & `connect-mongo`<br>• `authController.js` (register, login, logout, me)<br>• `authMiddleware.js` (session protection)<br>• `AuthContext.jsx` (global React authentication state)<br>• Full system integration and build verification |
| **Member 2** | **Member 2** | **Resource Backend & Authorization**<br>• `Resource` model schema & status management<br>• `resourceController.js` (create, get all, get by ID, update, delete)<br>• `resourceRoutes.js`<br>• Ownership authorization checks (preventing non-owners from editing/deleting) |
| **Member 3** | **Member 3** | **Resource Frontend**<br>• `Dashboard.jsx` (resource browsing, search & category filters)<br>• `ResourceCard.jsx` (item card with status badges & dynamic actions)<br>• `AddResource.jsx` & `EditResource.jsx`<br>• `ResourceDetails.jsx` |
| **Member 4** | **Member 4** | **Exchange Backend & Request Workflow**<br>• `ExchangeRequest` model<br>• `requestController.js` (createRequest, getRequests, acceptRequest, rejectRequest)<br>• `requestRoutes.js`<br>• State transition logic (marking resource `Pending` / `Accepted` and rejecting competing requests) |
| **Member 5** | **Member 5** | **Exchange Frontend & Interaction**<br>• `RequestModal.jsx` (exchange proposal dialog)<br>• `MyRequests.jsx` with tabs for **Received Requests** and **Sent Requests**<br>• Action handlers for "Accept" and "Reject" buttons<br>• Real-time request status indicator badges |
| **Member 6** | **Member 6** | **Validation, UI Styling, Error Handling & QA**<br>• Form validation logic (email regex, min password length, mandatory fields)<br>• Global styling (`index.css`) & responsive layout<br>• `AlertMessage.jsx` (unified error and success alerts)<br>• `Navbar.jsx`<br>• API testing and cross-browser verification |

---

## 🗄️ Database Architecture (3 Collections)

### 1. `User` Collection
```js
{
  _id: ObjectId,
  name: String,        // Required, trimmed
  email: String,       // Required, unique, lowercase, regex-validated
  password: String,    // Required, hashed with bcryptjs (min 6 characters)
  createdAt: Date,
  updatedAt: Date
}
```

### 2. `Resource` Collection
```js
{
  _id: ObjectId,
  title: String,       // Required, trimmed
  description: String, // Required, trimmed
  category: String,    // 'Books' | 'Study Material' | 'Electronics' | 'Lab Equipment' | 'Sports' | 'Other'
  condition: String,   // 'New' | 'Like New' | 'Good' | 'Fair'
  owner: ObjectId,     // Reference to User
  status: String,      // 'Available' | 'Pending' | 'Accepted' | 'Rejected' (Default: 'Available')
  createdAt: Date,
  updatedAt: Date
}
```

### 3. `ExchangeRequest` Collection
```js
{
  _id: ObjectId,
  resource: ObjectId,  // Reference to Resource
  requester: ObjectId, // Reference to User (the student proposing the swap)
  owner: ObjectId,     // Reference to User (the resource owner)
  message: String,     // Required proposal details
  status: String,      // 'Pending' | 'Accepted' | 'Rejected' (Default: 'Pending')
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔌 REST API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user & create session |
| `POST` | `/api/auth/login` | Public | Verify credentials & create session |
| `POST` | `/api/auth/logout` | Public | Destroy session & clear cookie |
| `GET` | `/api/auth/me` | Protected | Fetch current authenticated user |

### Resources (`/api/resources`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/resources` | Protected | Create a new resource listing |
| `GET` | `/api/resources` | Public | List all resources (with search, category, mine filters) |
| `GET` | `/api/resources/:id` | Public | Retrieve a specific resource by ID |
| `PUT` | `/api/resources/:id` | Protected (Owner) | Update an owned resource |
| `DELETE` | `/api/resources/:id` | Protected (Owner) | Delete an owned resource & related requests |

### Exchange Requests (`/api/requests`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/requests` | Protected | Submit an exchange request for a resource |
| `GET` | `/api/requests` | Protected | Get exchange requests (`?type=received` or `?type=sent`) |
| `PUT` | `/api/requests/:id/accept` | Protected (Owner) | Accept exchange request (marks resource Accepted) |
| `PUT` | `/api/requests/:id/reject` | Protected (Owner) | Reject exchange request |

---

## 🚀 Setup & Execution Guide

### Prerequisites
- **Node.js** (v18 or newer)
- **MongoDB** (Local instance or MongoDB Atlas URI)

### 1. Server Configuration
```bash
cd server
npm install
```
Configure `server/.env` (a template is provided in `server/.env.example`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/resource_exchange
SESSION_SECRET=resource_exchange_super_secret_session_key_2025
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```
*(Note: If no external MongoDB instance is running, an in-memory database will automatically launch as a hassle-free fallback for testing).*

Start the backend:
```bash
npm run dev
# Server will run on http://localhost:5000
```

### 2. Client Setup
Open a second terminal:
```bash
cd client
npm install
npm run dev
# Client will run on http://localhost:5173
```

Visit **`http://localhost:5173`** in your browser.

---

## 🎬 Faculty Demo Script (End-to-End Walkthrough)

To give an impressive demonstration of every single requirement, follow this structured scenario:

### Step 1: User 1 (Anjali) Registers & Adds Resource
1. Navigate to `http://localhost:5173/register`.
2. Register as:
   - **Name**: `Anjali Sharma`
   - **Email**: `anjali@example.com`
   - **Password**: `password123`
3. Click **Register** -> You are automatically logged in via express session.
4. Click **+ Add Resource**:
   - **Title**: `Java Programming Book`
   - **Category**: `Books`
   - **Condition**: `Good`
   - **Description**: `8th Edition by Herbert Schildt, clean pages.`
5. Click **Add Resource** -> Demonstrates **CREATE** (CRUD).
6. View on Dashboard -> Demonstrates **READ** (CRUD).

### Step 2: User 1 Edits & Deletes
1. On the card for `Java Programming Book`, click **Edit**.
2. Change Title to: `Advanced Java Programming Book`.
3. Click **Save Changes** -> Demonstrates **UPDATE** (CRUD).
4. Add another test resource (e.g. `Old Calculator`) and click **Delete** -> Demonstrates **DELETE** (CRUD).
5. User 1 logs out.

### Step 3: User 2 (Rahul) Registers & Requests Exchange
1. Open an Incognito window (or log out and click Register).
2. Register as:
   - **Name**: `Rahul Verma`
   - **Email**: `rahul@example.com`
   - **Password**: `password123`
3. On Dashboard, locate `Advanced Java Programming Book` owned by Anjali.
4. Click **Request Exchange**:
   - Message: *"I have a Python Programming Book in excellent condition to exchange."*
5. Click **Send Request** -> Notification confirms request sent.
6. Open **My Requests** -> Switch to **Sent Requests** tab to see status: `Pending`.

### Step 4: User 1 Accepts Request
1. Log back in as `anjali@example.com`.
2. Click **My Requests** -> Notice the incoming proposal under **Received Requests**.
3. View Rahul's proposal: *"I have a Python Programming Book in excellent condition to exchange."*
4. Click **Accept**:
   - Request status updates to `Accepted`.
   - The book's status on the dashboard updates to `Accepted`.
   - Any competing requests are handled gracefully.

**In this 4-step sequence, you have visibly proven:**
- Authentication + Express Sessions
- Full CRUD operations
- Form Validation on both ends
- REST APIs & MongoDB persistence
- Clean React UI with status feedback
