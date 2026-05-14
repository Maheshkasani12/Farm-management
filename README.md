# 🌿 FarmAI — AI-Powered Farm Management System

A complete, production-ready **MERN Stack** web application for intelligent livestock management with a built-in AI disease prediction engine.

---

## 📸 Features

| Feature | Description |
|---|---|
| 🔐 Auth System | JWT-based login, signup with security key, OTP forgot password |
| 👥 Role-Based Access | Admin sees all data; Farmers see only theirs |
| 🐄 Animal Management | Cows, Buffaloes, Goats, Chickens with full CRUD |
| 📊 Data Logging | Production, Disease, Medicine, Food & Water records |
| 🤖 AI Prediction | Rule-based engine analyzes 30-day data for disease risk |
| 💬 AI Chatbot | Floating assistant for feeding, disease, and medicine help |
| 📈 Charts | Line & bar charts for production and food trends |
| 🛡️ Prevention Tips | Per-animal care guidelines with emergency contacts |
| 📱 Responsive UI | Mobile-first Tailwind CSS with green farm theme |

---

## 🧱 Tech Stack

**Frontend:** React 18, React Router v6, Tailwind CSS, Axios, Chart.js, React Hot Toast, Heroicons

**Backend:** Node.js, Express.js, Mongoose, bcryptjs, jsonwebtoken, express-validator

**Database:** MongoDB (local or Atlas)

**AI:** Custom rule-based engine (`/backend/utils/aiEngine.js`) — easily upgradeable to ML model

---

## 📁 Folder Structure

```
farm-management/
├── backend/
│   ├── controllers/
│   │   ├── authController.js     ← Register, Login, OTP, Reset Password
│   │   ├── animalController.js   ← Animal CRUD
│   │   ├── recordController.js   ← Production, Disease, Medicine, FoodLog
│   │   ├── aiController.js       ← AI predict, chatbot, prevention
│   │   └── userController.js     ← Profile, password change
│   ├── middleware/
│   │   └── auth.js               ← JWT protect + role authorize
│   ├── models/
│   │   ├── User.js               ← User schema with bcrypt
│   │   ├── Animal.js             ← Animal schema
│   │   └── Records.js            ← Production, Disease, Medicine, FoodLog schemas
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── animalRoutes.js
│   │   ├── recordRoutes.js
│   │   ├── aiRoutes.js
│   │   └── userRoutes.js
│   ├── utils/
│   │   ├── aiEngine.js           ← 🤖 AI disease prediction engine
│   │   └── seedData.js           ← Demo data seeder
│   ├── server.js                 ← Express app entry point
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/           ← Spinner, Modal, Badges, StatCard, etc.
│   │   │   ├── layout/           ← Navbar + Outlet Layout
│   │   │   └── chatbot/          ← Floating AI Chatbot
│   │   ├── context/
│   │   │   └── AuthContext.js    ← Global auth state
│   │   ├── pages/
│   │   │   ├── auth/             ← Login, Signup, ForgotPassword
│   │   │   ├── dashboard/        ← Main dashboard with animal cards
│   │   │   ├── animals/          ← AnimalList, AnimalDetail, DataDisplay
│   │   │   ├── ai/               ← AIPrediction, AIResult, Precautions, Prevention
│   │   │   └── profile/          ← Profile, Password, Account Info
│   │   ├── services/
│   │   │   └── api.js            ← Axios API layer
│   │   ├── App.js                ← Routes + AuthProvider
│   │   └── index.css             ← Tailwind + custom styles
│   ├── tailwind.config.js
│   └── package.json
│
├── package.json                  ← Root: run both with concurrently
└── README.md
```

---

## 🚀 Quick Start

### 1. Prerequisites

- Node.js v16+ and npm
- MongoDB running locally **or** MongoDB Atlas account

### 2. Clone and Install

```bash
# Clone / unzip the project
cd farm-management

# Install all dependencies (frontend + backend)
npm run install:all
```

### 3. Configure Backend Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/farm_management
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
SECURITY_KEY=FARM2024
NODE_ENV=development
```

### 4. Seed Demo Data

```bash
npm run seed
```

This creates:
- **Admin:** `admin@farm.com` / `admin123`
- **Farmer:** `farmer@farm.com` / `farmer123`
- Sample animals + 30 days of health records

### 5. Run the App

```bash
# From root directory — runs both frontend & backend
npm run dev
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000/api |
| Health Check | http://localhost:5000/api/health |

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login (email or contact) |
| POST | `/api/auth/forgot-password` | Send OTP |
| POST | `/api/auth/verify-otp` | Verify OTP |
| POST | `/api/auth/reset-password` | Reset password |
| GET | `/api/auth/me` | Get current user |

### Animals (Protected)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/animals` | Get all animals |
| POST | `/api/animals` | Add animal |
| GET | `/api/animals/:id` | Get single animal |
| PUT | `/api/animals/:id` | Update animal |
| DELETE | `/api/animals/:id` | Remove animal |

### Records (Protected)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/records/animals/:id/all` | All records for animal |
| POST/GET | `/api/records/animals/:id/production` | Milk/egg logs |
| POST/GET | `/api/records/animals/:id/disease` | Disease records |
| POST/GET | `/api/records/animals/:id/medicine` | Medicine logs |
| POST/GET | `/api/records/animals/:id/food` | Food & water logs |

### AI (Protected)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/ai/predict/:animalId` | Predict disease |
| POST | `/api/ai/chat` | Chatbot response |
| GET | `/api/ai/prevention/:type` | Prevention tips |

---

## 🤖 AI Engine

Located at `backend/utils/aiEngine.js`

**How it works:**

1. Fetches last 30 days of Production, Disease, Medicine, and Food records
2. Computes indicators:
   - Production drop % (week-over-week)
   - Poor appetite ratio
   - Medicine treatment count
   - Disease event frequency
3. Matches active conditions against a disease rule knowledge base
4. Returns: `{ disease, confidence, symptoms, precautions, medicines, healthScore, indicators }`

**Diseases detected:** Mastitis, Foot & Mouth Disease, Newcastle Disease, Bloat, Respiratory Infection, General Weakness

**To upgrade to ML:** Replace the `analyze()` function in `aiEngine.js` with your model inference call. The interface contract remains the same.

---

## 🎨 Theme Customization

Edit `frontend/tailwind.config.js` to change the farm color palette:

```js
colors: {
  farm: {
    600: '#16a34a',  // primary green
    700: '#15803d',  // hover
    800: '#166534',  // dark
  }
}
```

---

## 🔒 Security Notes

- Passwords hashed with bcrypt (12 rounds)
- JWT with configurable expiry
- Role-based middleware on all protected routes
- Input validation on backend
- Soft-delete for animals (no hard deletes)
- OTP expires in 10 minutes

---

## 📝 License

MIT License — free to use and modify for educational and commercial purposes.

---

**Built with ❤️ for Indian farmers using the MERN Stack + AI**
