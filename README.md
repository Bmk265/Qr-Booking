# Shree Annapurna — QR Menu, Table Ordering, Takeaway & Reservations Suite

A 100% free-tier (Firebase Spark Plan), zero-server-cost restaurant ordering platform built with **HTML + Tailwind CSS CDN + Vanilla JavaScript + Firebase v10 Modular SDK**.

## Pages Included
- `/index.html?table=T4` — Customer QR Menu (Dine-In & Takeaway mode toggle, shared table cart, live KOT status, UPI/Razorpay/Cash bill pay, GST PDF print, WhatsApp tracking)
- `/book.html` — Customer Table Reservation (Date, Time Slot, Party Size, Occasion, free-table availability, Booking QR, WhatsApp tracking)
- `/kitchen.html` — Kitchen Display System (KDS) with 3 columns, color timers, station filters, audio chime, browser notifications & Sold Out toggle
- `/counter.html` — Counter / Captain Dashboard (color-coded floor grid, split bill, discount, 80mm thermal KOT/GST print, Takeaway queue & walk-in parcels)
- `/manager.html` — Manager Dashboard (3-card Combined Home, Chart.js reports, Reservations Day/Week calendar, Menu & QR PNG/Print manager, Payment & Takeaway settings, Staff manager)
- `/admin.html` — Super Admin Panel (Multi-restaurant branches, Global defaults, User Roles, CSV/JSON backup, zero-code Firebase Config Setup)

---

## Step-by-Step Setup & Deployment (Free Firebase Spark Plan)

### 1. Create Firebase Project (Free)
1. Go to [console.firebase.google.com](https://console.firebase.google.com) and click **Add project**.
2. Keep the **Spark (Free)** plan — no billing card required for Firestore, Hosting, and Email/Google Auth.

### 2. Enable Firestore + Auth + Storage
1. In Firebase Console: **Build > Firestore Database > Create database** (choose Production mode, nearest region e.g. `asia-south1` Mumbai).
2. Go to **Build > Authentication > Get started** and enable:
   - **Email/Password**
   - **Google**
   - *(Optional)* **Phone** (if enabling Phone OTP)
3. *(Optional)* Go to **Build > Storage > Get started** for dish photo & logo uploads (if skipped, the app automatically stores compressed thumbnails cleanly).
4. In **Authentication > Users**, add your first Admin user, copy their `UID`, and create a document in Firestore `users/{UID}` with:
   ```json
   { "uid": "<UID>", "role": "admin", "name": "Owner", "email": "owner@example.com", "isActive": true }
   ```

### 3. Paste Config (No Code Editing Needed)
1. In Firebase Console, click **Project Settings (⚙️) > Your apps > Web (`</>`)** and copy the `firebaseConfig` object.
2. Open `/admin.html` in your browser, paste the snippet into **Firebase Config Setup**, click **Auto-Fill Fields**, and click **Save Config & Connect Firebase**.
3. Click **🌱 Seed Shree Annapurna Sample Data** to populate sample dishes, categories, tables T1–T10, and demo bookings into Firestore.

### 4. Deploy to Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # select your project, public directory = "."
firebase deploy
```
Also deploy the security rules:
```bash
firebase deploy --only firestore:rules
```

### 5. Add Menu & Configure Payments from Manager
1. Open `/manager.html` and sign in with your Admin/Manager account.
2. Go to **Payment Settings** and enter your **UPI ID**, **Merchant Name**, and optional **Razorpay Key ID** (never hardcoded in source).
3. Go to **Menu Manager** to customize dishes, prices, Happy Hour prices, and **Restaurant & Takeaway** to set packing charges and reservation slots.

### 6. Print Table QRs
1. Open **Manager > Tables & QRs**.
2. Confirm the **QR Base URL** matches your deployed `https://<project>.web.app` domain.
3. Click **Print All QRs (1 Page)** or download individual print-ready **PNG** QR codes for Tables `T1`–`T10`.
