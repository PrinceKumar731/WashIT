# Laundry Management System with QR Code

Full-stack laundry management application with:

- React + Vite + Tailwind CSS frontend
- Node.js + Express backend
- MongoDB with Mongoose
- QR code generation using `qrcode`
- QR scanning using `html5-qrcode`

## Project Structure

- `backend` - Express API, JWT auth, MongoDB models
- `frontend` - React app for student and admin workflows

## Features

- Student and admin signup/login
- JWT-based protected routes
- Student IDs in the format `YYNNNN` such as `240222`
- Student QR generation with JSON payload:

```json
{
  "studentId": "240222",
  "name": "Student Name",
  "role": "student"
}
```

- Student dashboard with QR code and laundry history
- Admin dashboard with webcam QR scanner
- Add laundry entries and update status sequentially:
  `Pending -> Washing -> Ready -> Collected`

## Backend Setup

1. Copy `backend/.env.example` to `backend/.env`
2. Update:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/laundry_management
JWT_SECRET=replace_with_a_secure_secret
CLIENT_URL=http://localhost:5173
```

3. Start the backend:

```bash
cd backend
npm install
npm run dev
```

## Frontend Setup

1. Copy `frontend/.env.example` to `frontend/.env`
2. Update:

```env
VITE_API_URL=http://localhost:5000/api
```

3. Start the frontend:

```bash
cd frontend
npm install
npm run dev
```

## Default URLs

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

## Notes

- The webcam scanner requires browser camera permission.
- End-to-end runtime testing requires a running MongoDB instance.
- Frontend production build has been verified successfully.
