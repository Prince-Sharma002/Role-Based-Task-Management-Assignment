# Role-Based Task Management App

## Overview

This project is a simple role-based task management system with:

- **Backend**: Node.js + Express + MongoDB (Mongoose)
- **Frontend**: React (Create React App)
- **Auth**: JWT-based authentication with three roles: `Admin`, `Manager`, and `User`

The app allows authenticated users to manage tasks, with access controlled by user roles.


## Backend Setup (`backend`)

1. **Go to backend folder**

   ```bash
   cd backend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Create a `.env` file inside `backend` with at least:

   ```env
   MONGO_URI=mongodb://localhost:27017/role_based_task_db
   JWT_SECRET=your_jwt_secret_here
   PORT=5000
   ```


4. **Run the backend (development)**

   ```bash
   npm start
   ```

5. **Backend URL**

   - Base URL: `http://localhost:5000`
   - API base path: `http://localhost:5000/api`

---

## Frontend Setup (`frontend`)

1. **Go to frontend folder**

   ```bash
   cd frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Run the frontend**

   ```bash
   npm start
   ```


## Sample Credentials (Roles: Admin, Manager, User)

### Admin

- **Username**: `prince12846sharma`
- **Password**: `asdfghjkl`

### Manager

- **Username**: `prince12847sharma`
- **Password**: `asdfghjkl`

### User

- **Username**: `prince12845sharma`
- **Password**: `asdfghjkl`
