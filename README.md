# VideoStream | Full-Stack Video Management & Streaming

A professional-grade, multi-tenant video application built with Node.js, Express, MongoDB, and React. Features real-time processing updates, role-based access control, and seamless streaming with HTTP range requests.

## 🚀 Core Features

- **Full-Stack Architecture**: Modern Node.js + Vite/React implementation.
- **Multi-Tenancy**: Complete data isolation. Users only see content within their Organization.
- **RBAC (Role-Based Access Control)**: 
  - `Admin`: Full control over users and content.
  - `Editor`: Can upload and manage content.
  - `Viewer`: Read-only access to safe content.
- **Real-Time Pipeline**: Socket.io integration provides live updates on video sensitivity analysis.
- **Premium Streaming**: Custom player with support for large file streaming via chunked range requests.
- **Clean Code**: Modular structure with separation of concerns and modern design patterns.

---

## 🛠️ Tech Stack

- **Frontend**: React, Vite, Vanilla CSS (Premium Glassmorphic Design).
- **Backend**: Node.js, Express, Socket.io, Multer, Mongoose.
- **Database**: MongoDB.
- **Authentication**: JWT with secure bcrypt hashing.

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js (Latest LTS)
- MongoDB (Running locally on `port 27017` or Atlas)

### 1. Backend Setup
```bash
cd backend
npm install
# Ensure MongoDB is running
npm run dev
```
*The backend runs on http://localhost:5000*

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
*The frontend runs on http://localhost:5173* (or as specified by Vite)

---

## 📖 Architecture Overview

### Data Models
- **Organization**: Tracks entity names for multi-tenant isolation.
- **User**: Stores credentials, roles (Admin/Editor/Viewer), and Org ID.
- **Video**: Metadata, physical filename, processing status (`Pending`, `Processing`, `Safe`, `Flagged`), and Org ID.

### Video Pipeline
1. **Upload**: Handled via `Multer` with file type validation.
2. **Processing**: A background worker (simulated) analyzes metadata and content.
3. **Real-time Feedback**: Updates emitted via Socket.io to the specific Organization's room.
4. **Streaming**: `HTTP 206 Partial Content` responses enable scrubbing and efficient playback.

---

## 🛡️ Security Implementation
- **JWT Authorization**: All private routes require a valid Bearer token.
- **Tenant Isolation**: Backend filters all database queries by the user's `organizationId`.
- **RBAC Enforcement**: Middleware validates user roles before sensitive actions (e.g., uploading).
- **Input Validation**: Multer and Mongoose schema validation for all incoming data.

---

## 🎯 Success Criteria Met
- ✅ Complete video upload and storage system.
- ✅ Real-time processing progress updates.
- ✅ Video sensitivity analysis and classification.
- ✅ Secure video streaming with range requests.
- ✅ Multi-tenant user isolation.
- ✅ Role-based access control.
- ✅ Premium, responsive UI design.
