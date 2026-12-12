HOOKED BY LINA — Slow Handcraft & Studio Management Platform

A responsive, full-stack web application built for Hooked By Lina, an Eastern Cape hand-crocheted knitwear atelier based in Mthatha and Nieu-Bethesda, South Africa.

The Problem & Solution

Small, made-to-order craft businesses often manage custom orders through scattered WhatsApp messages. This leads to lost sizing details, missed reference pictures, manual status updates, and customers repeatedly asking when their garment will be ready.

Hooked By Lina solves this with a unified platform:

Customers can browse the live catalog, commission made-to-order or custom-designed pieces (with optional reference photos), and track their garment's live progress (Order Received → Weaving → Ready to Dispatch → Dispatched) using their unique HBL-XXXXXX order code.

The Owner has a dedicated Owner Studio Dashboard to manage online and in-studio walk-in orders, update weaving statuses in real time, add/edit/delete catalog items (via image upload or URL), and toggle storewide sales.

Key Features

Customer Experience

Responsive Storefront: Adapts across mobile, tablet, and desktop with skeleton loading states and smooth animations.

Search, Filter & Sort: Filter by garment category, availability/gauge, or search by natural fiber.

Custom Creations: Dedicated form for customers to describe bespoke designs and attach an optional PNG/JPEG reference picture.

Live Order Tracking: Signed-in customers can track their own orders via Order Code or view their personal order history.

Handcrafted Bag & Checkout: Supports optional Artisan Collective Endowment contributions and South African payment gateway selection, gated by Firebase Authentication (Sign In, Create Account, and Forgot Password).

Owner Studio Dashboard

Automatic Role Routing: Signing in with the configured owner email automatically opens the Owner Studio and hides customer-only navigation.

Live Order & Weaving Queue: View real-time stats (Total Orders, In Weaving, Ready to Dispatch, Total Value in ZAR) and update order statuses with one click.

Walk-in Order POS: Record in-studio orders for either existing catalog garments or custom client designs with optional reference photos.

Catalog Management (CRUD): Add, edit, and delete products with support for direct PNG/JPEG uploads (auto-compressed) or image URLs.

Specials & Sales: Enable or disable a storewide discount banner that automatically recalculates prices across the site.

Tech Stack

Frontend: HTML5, Tailwind CSS (CDN), Custom CSS3 animations, Vanilla JavaScript (ES6 Modules), Lucide Icons

Backend & Database: Firebase Authentication (Email/Password) & Cloud Firestore (real-time listeners)

Hosting: Static hosting compatible (Netlify, Vercel, or Firebase Hosting)

Project Structure

hooked-by-lina/
├── .gitignore
├── index.html
├── README.md
├── css/
│   └── styles.css
└── js/
    ├── config.example.js    # Safe template committed to Git
    ├── config.js            # Local Firebase keys (ignored by Git)
    ├── firebase.js          # Firebase initialization
    ├── products.js          # Default seed catalog
    ├── state.js             # Shared app state & XSS sanitization
    ├── auth.js              # Authentication & role-based routing
    ├── orders.js            # Firestore CRUD, tracking & image compression
    ├── main.js              # App entry point, router & event handlers
    └── views/
        ├── storeViews.js    # Home, Collection, Skeletons & Product Detail
        └── accountViews.js  # Saved, Bag, Custom Order, Tracker & Owner Studio


Local Setup

Clone the repository

git clone <your-private-repo-url>
cd hooked-by-lina


Configure Firebase keys

Copy js/config.example.js and rename the copy to js/config.js.

Paste your Firebase project credentials into js/config.js and set OWNER_EMAIL.

(Note: js/config.js is listed in .gitignore so secrets are never committed to version control.)

Enable Firebase Services

In the Firebase Console, enable Authentication → Email/Password.

Create a Cloud Firestore database and publish the security rules so customers can only read/create their own orders and only the owner can manage products, sales, and order statuses.

Run locally

Because the app uses ES6 modules (type="module"), serve it using VS Code Live Server (or any local HTTP server) rather than opening index.html directly from the file explorer.

Security & Privacy

Secret Management: Local Firebase config (js/config.js) is excluded via .gitignore, with js/config.example.js provided as a template.

Role-Based Access Control: Enforced both in the UI and server-side via Firestore Security Rules (isOwner() and customerEmail == request.auth.token.email).

XSS Protection: All user-supplied text (names, addresses, custom notes, and tracking codes) is escaped before rendering.

Test Data Only: All orders, customer names, and contact details in the live demo are fictional test data.

Test Accounts (For Reviewers)

Replace with your active test credentials before submitting:

Owner Role: owner@hookedbylina.co.za / 

Customer Role: customer@example.co.za / 
