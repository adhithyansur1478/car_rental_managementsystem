# 🚗 AutoRent — Car Rental System
### Complete Setup Guide (For Non-Technical Users)

---

## 📋 What Your Friend Needs to Do — Quick Overview

1. Install XAMPP
2. Start Apache + MySQL in XAMPP
3. Put the project folder in the right place
4. Import the database
5. Open the website in a browser

That's it! No coding needed. Follow the steps below carefully.

---

## 🔽 STEP 1 — Download & Install XAMPP

1. Go to: **https://www.apachefriends.org/download.html**
2. Download **XAMPP for Windows** (choose the latest PHP 8.x version)
3. Run the downloaded `.exe` installer
4. During installation — click **Next** on everything (default settings are fine)
5. When asked about components, make sure **Apache** and **MySQL** are checked ✅
6. Install to the default location: `C:\xampp`

---

## ▶️ STEP 2 — Start XAMPP (Every Time You Use the Project)

1. Find **XAMPP Control Panel** in your Start menu or Desktop shortcut — open it
2. You'll see a list of services. Click the **Start** button next to:
   - ✅ **Apache**
   - ✅ **MySQL**
3. Both should turn **green** — that means they're running
4. If Windows Firewall asks for permission — click **Allow**

> ⚠️ You must do this **every time** before opening the website. XAMPP does not start automatically.

---

## 📁 STEP 3 — Put the Project in the Right Folder

### Option A — Received as a ZIP file

1. You'll receive a file called something like `car-rental-system.zip`
2. **Right-click** it → **Extract All** (or use WinRAR / 7-Zip)
3. After extracting, you'll have a folder called `car-rental-system`
4. **Move** (cut & paste) that folder into:
   ```
   C:\xampp\htdocs\
   ```
5. Final path should look like:
   ```
   C:\xampp\htdocs\car-rental-system\
   ```

### Option B — Using Git Clone (if you know Git)

1. Open Command Prompt (press `Win + R`, type `cmd`, press Enter)
2. Type:
   ```
   cd C:\xampp\htdocs
   git clone <YOUR_REPO_URL> car-rental-system
   ```
   (Replace `<YOUR_REPO_URL>` with the actual GitHub link)

---

## 🗄️ STEP 4 — Set Up the Database

The database contains all the car listings, user accounts, and booking records. You need to import it.

### 4A — Open phpMyAdmin

1. Make sure XAMPP is running (Apache + MySQL green)
2. Open your browser and go to:
   ```
   http://localhost/phpmyadmin
   ```
3. You'll see the phpMyAdmin panel — it's the database management UI

### 4B — Create the Database

1. On the left sidebar, look for the **New** button (top left)
2. In the "Database name" box type exactly:
   ```
   car_rental_system
   ```
3. Click **Create**

### 4C — Import the SQL File

The project includes a ready-to-import database file inside the `DB` folder in the project root.

1. Click on `car_rental_system` in the left sidebar to select it
2. Click the **Import** tab at the top
3. Click **Choose File**
4. Navigate to and select this file:
   ```
   C:\xampp\htdocs\car-rental-system\DB\car_rental_system.sql
   ```
5. Click **Open**
6. Scroll down and click the **Import** button (or **Go**)
7. You should see a green success message ✅

> 💡 This file contains the **complete database** — all tables, car listings, admin account, and any existing data. You do NOT need to do anything else — all the data is already inside this file.

---

## 🌐 STEP 5 — Open the Website

Open your browser and navigate to the brand new Landing Page:

```
http://localhost/car-rental-system/index.html
```

From this page, you can access both the Customer side and the Admin Panel:
1. Click the **Login Portal** button in the top right corner.
2. Select **Customer** to book cars or **Admin** to manage the system.

**Default Admin Login:**
| Field | Value |
|---|---|
| Username | `admin1` |
| Password | `123456` |

**To create a user account:**
- Go to the Customer login page via the portal and click **Register** to fill in your details.

---

---

## 🔐 Default Credentials Summary

| Role | Portal Shortcut | Username/Email | Password |
|---|---|---|---|
| Admin | `/frontend/admin/admin_login.html` | `admin1` | `123456` |
| User (demo) | `/frontend/login.html` | Register a new account | — |

---



## 📂 Project Folder Structure (for reference)

```
car-rental-system/
│
├── frontend/              ← All HTML/CSS/JS (what users see)
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── my_bookings.html
│   ├── payment_history.html
│   ├── profile.html
│   ├── uploads/cars/      ← Uploaded car images go here
│   └── admin/             ← Admin panel pages
│
├── backend/               ← PHP server-side logic
│   ├── api/               ← User-facing APIs
│   ├── admin/             ← Admin APIs
│   ├── auth/              ← Login / Register
│   ├── config/db.php      ← Database connection settings
│   └── database/
│       └── schema.sql     ← ⭐ Import this file into phpMyAdmin
│
└── README.md              ← This file
```

---


