# MongoDB Setup & Connection Guide

## Prerequisites

### 1. Install MongoDB Community Server

#### On Windows:
1. Download from: https://www.mongodb.com/try/download/community
2. Run the MSI installer
3. Choose "Install MongoDB as a Service" (recommended)
4. Accept default installation path: `C:\Program Files\MongoDB\Server\X.X`

#### Verify Installation:
- Open PowerShell and run:
  ```
  mongod --version
  mongo --version
  ```

---

## MongoDB Connection Setup

### Step 1: Start MongoDB

#### Option A: As Windows Service (Automatic)
MongoDB runs automatically if installed as a service.
- Verify: Open Services (services.msc) and look for `MongoDB`

#### Option B: Run Manually
Open PowerShell and run:
```
mongod
```

You should see:
```
[initandlisten] Listening on 127.0.0.1:27017
```

---

### Step 2: Verify .env File

**Location:** `backend/.env`

**Required variables:**
```
MONGODB_URI=mongodb://localhost:27017/university-attendance
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=5000
```

**Important:** Variable name is `MONGODB_URI` (not `MONGO_URI`)

---

### Step 3: Seed Database with Demo Users

In PowerShell:
```
cd "c:\xampp\htdocs\University Attendance System\University Attendance System\backend"
```

Seed the database:
```
node seed.js
```

Expected output:
```
Connected to MongoDB
Cleared existing data
Created college
Created department
Created demo users

=== DEMO CREDENTIALS ===
Super Admin: admin@university.edu / admin123
Dept Admin: deptadmin@university.edu / admin123
Faculty: faculty@university.edu / faculty123
Student: student@university.edu / student123
========================

Database seeded successfully!
```

---

### Step 4: Start Backend Server

Run:
```
npm run dev
```

Expected output:
```
Connected to MongoDB
Server running on port 5000
```

---

## Troubleshooting

### Issue: "MongoDB connection error"
**Cause:** MongoDB service not running

**Fix:**
1. Verify MongoDB is running:
   ```
   mongod
   ```
2. Wait 5-10 seconds for it to start
3. Then run backend server

### Issue: "Invalid credentials" on login
**Cause:** No users in database (seed.js not run)

**Fix:**
1. Make sure MongoDB is running
2. Run seed script: `node seed.js`
3. Try login again

### Issue: Connection timeout
**Cause:** MongoDB not accessible on localhost:27017

**Fix:**
1. Check MongoDB is running: `mongod`
2. Verify firewall isn't blocking port 27017
3. Check .env has correct `MONGODB_URI`

---

## Quick Connection Test

Create a file `testMongo.js` in `backend/` folder:

```javascript
const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/university-attendance')
  .then(() => {
    console.log('✓ MongoDB connected successfully');
    process.exit(0);
  })
  .catch((err) => {
    console.error('✗ MongoDB connection failed:', err.message);
    process.exit(1);
  });
```

Run:
```
node testMongo.js
```

---

## Full Startup Sequence (Windows)

1. **Open Terminal 1** - Start MongoDB:
   ```
   mongod
   ```

2. **Open Terminal 2** - Seed database:
   ```
   cd "c:\xampp\htdocs\University Attendance System\University Attendance System\backend"
   node seed.js
   ```

3. **Same Terminal 2** - Start backend:
   ```
   npm run dev
   ```

4. **Open Terminal 3** - Start frontend:
   ```
   cd "c:\xampp\htdocs\University Attendance System\University Attendance System\frontend"
   npm start
   ```

5. **Results:**
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000
   - MongoDB: localhost:27017

---

## Database Location

MongoDB stores data in:
```
C:\Program Files\MongoDB\Server\[version]\data
```

To view collections, use MongoDB Compass (GUI):
1. Download: https://www.mongodb.com/products/compass
2. Connect to: `mongodb://localhost:27017`
3. Browse collections: `university-attendance` database

---

## Next Steps After Setup

1. ✓ MongoDB running
2. ✓ Database seeded with demo users
3. ✓ Backend server running
4. ✓ Frontend running
5. → Login with demo credentials
6. → Test application features

If issues persist, check:
- MongoDB console for connection logs
- Backend console (npm run dev) for errors
- Browser console (F12) for frontend errors
