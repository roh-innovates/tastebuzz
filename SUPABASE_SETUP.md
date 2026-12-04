# TasteBuzz — Complete Supabase Backend & Deployment Setup Guide

This step-by-step guide walks you through connecting the **TasteBuzz** online storefront (`index.html`) and Admin Dashboard (`admin.html`) to a free **Supabase** backend (PostgreSQL Database, Authentication, Row Level Security, and Image Storage) — no backend coding required.

---

## Project Files Overview

```text
tastebuzz/
├── index.html               # Public TasteBuzz storefront (menu, cart, checkout, custom cakes)
├── admin.html               # Protected Admin Login & Kitchen Dashboard
├── css/
│   └── styles.css           # Editorial food-magazine custom styling
├── js/
│   ├── config.js            # Supabase URL, Anon Key, and WhatsApp number (EDIT THIS!)
│   ├── supabase-client.js   # Shared Supabase client & formatting helpers
│   ├── app.js               # Storefront logic (menu, filters, cart, checkout, cake inquiries)
│   └── admin.js             # Admin auth guard, orders manager, menu CRUD, image uploads
├── assets/                  # TasteBuzz brand logos, chef portrait, food & cake photos
├── supabase/
│   ├── schema.sql           # Tables, RLS security policies, and `food-images` Storage bucket
│   └── seed.sql             # Initial TasteBuzz dishes with editable BDT prices
└── SUPABASE_SETUP.md        # This setup guide
```

---

## Step 1: Create a Free Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and click **Start your project** (sign in with GitHub or Email).
2. Click **New Project**.
3. Choose or create an Organization, then enter:
   - **Project Name:** `tastebuzz`
   - **Database Password:** Create and save a strong password somewhere safe.
   - **Region:** Choose the closest region to Bangladesh (e.g., **South Asia (Mumbai)** or **Southeast Asia (Singapore)** for fastest loading in Shibganj).
4. Click **Create new project** and wait ~1–2 minutes until the dashboard is ready.

---

## Step 2: Run `supabase/schema.sql` (Tables, RLS & Storage Bucket)

1. In your Supabase project sidebar, click **SQL Editor** → **New query**.
2. Open the file `supabase/schema.sql` from this project, copy **all** of its contents, and paste it into the Supabase SQL Editor.
3. Click **Run** (or press `Ctrl + Enter` / `Cmd + Enter`).
4. You should see **Success. No rows returned.**

What this script automatically creates:
- **`public.menu_items`** table for all TasteBuzz food cards.
- **`public.orders`** table for both regular food orders (`order_type = 'regular'`) and custom cake pre-order inquiries (`order_type = 'custom_cake'`).
- **Row Level Security (RLS)** policies:
  - Everyone can view `menu_items` and submit new `orders` without logging in.
  - Only an authenticated Admin can read/update/delete `orders` or add/edit/delete `menu_items`.
- **`food-images` Storage bucket** (public read, authenticated-only upload/update/delete, 5 MB limit per photo).

---

## Step 3: Run `supabase/seed.sql` (Pre-Populate TasteBuzz Menu)

1. In the Supabase **SQL Editor**, open a **New query**.
2. Copy the entire contents of `supabase/seed.sql` and paste it into the editor.
3. Click **Run**.
4. Verify in **Table Editor** → **`menu_items`** that all TasteBuzz dishes (Morog Polao, Khichuri Platters, Homemade Pizzas, Momos, Custom Cakes, Caramel Pudding, Patishapta Pitha, etc.) appear with their BDT prices and local `assets/` image paths.

> **Tip:** You can edit any price, description, photo, availability toggle, or House Favorite spotlight flag anytime from `admin.html` once logged in.

---

## Step 4: Verify the `food-images` Storage Bucket

`schema.sql` creates the `food-images` bucket automatically. To double-check:
1. In the left sidebar, click **Storage**.
2. Confirm a bucket named **`food-images`** is listed with a **Public** badge.
3. If your project requires manual bucket creation via UI:
   - Click **New bucket**, name it `food-images`, toggle **Public bucket** to **ON**, and click **Create bucket**.
   - Re-run Section 4 of `supabase/schema.sql` to apply the public-read / admin-write storage policies.

---

## Step 5: Create Afroza's Admin Account & Lock Down Public Signups

Because `admin.html` uses Supabase Authentication to protect customer orders and menu editing:

1. In the Supabase sidebar, go to **Authentication** → **Users**.
2. Click **Add user** → **Create new user**.
3. Enter Afroza's admin credentials:
   - **Email:** `afrozamoni10@gmail.com` (or preferred admin email)
   - **Password:** Choose a strong password
   - Check **Auto Confirm User** so the account can sign in immediately.
4. Click **Create user**.
5. **Important Security Step — Disable Public Self-Signups:**
   - Go to **Authentication** → **Providers** → **Email** (or **Sign In / Providers**).
   - Keep **Enable Email provider** turned **ON**, and turn **OFF** *"Allow new users to sign up"* (under **Authentication** → **Settings / User Signups**).
   - This ensures **only** the admin user(s) you manually create in the Supabase dashboard can ever sign into `admin.html` and access customer orders or edit the menu.

---

## Step 6: Configure `js/config.js`

1. In your Supabase dashboard, go to **Project Settings** (gear icon) → **API** (or **Data API** & **API Keys**).
2. Copy:
   - **Project URL** (looks like `https://xxxxxxxxxxxx.supabase.co`)
   - **anon / public key** (starts with `eyJ...` or `sb_publishable_...`)
3. Open `js/config.js` in this project and replace the placeholders:

```javascript
window.TASTEBUZZ_CONFIG = {
    SUPABASE_URL: 'https://your-project-ref.supabase.co',
    SUPABASE_ANON_KEY: 'your-public-anon-key-here',
    WHATSAPP_NUMBER: '8801XXXXXXXXX', // TasteBuzz WhatsApp number with 880, no + or spaces
    // ...keep the rest unchanged
};
```

> **Is it safe to put the `anon` key in `js/config.js`?**
> Yes! Supabase's `anon` key is designed for public browser apps. Never put the `service_role` secret key in frontend code — Row Level Security (RLS) enforces all permissions safely on the database server.

---

## Step 7: Test Locally

Run the project through a local web server (recommended over double-clicking HTML files so browser APIs, storage, and paths work cleanly):

- **Option A — VS Code Live Server (Easiest):**
  1. Open the `tastebuzz` folder in VS Code.
  2. Install the **Live Server** extension by Ritwick Dey.
  3. Right-click `index.html` → **Open with Live Server**.
- **Option B — Python 3:**
  ```bash
  python -m http.server 5500
  ```
  Then visit `http://localhost:5500/index.html` and `http://localhost:5500/admin.html`.
- **Option C — Node.js:**
  ```bash
  npx serve .
  ```

### Quick Verification Checklist
1. Open `index.html`:
   - Confirm the menu shows the **"Live Kitchen Menu"** green indicator.
   - Test category pills, Explore-by-Category photo cards, and live search.
   - Add 2–3 dishes to your cart, open the Cart Drawer, and submit a test order.
   - Confirm the **Order Confirmation Modal** appears with a unique Order ID (`TB-...`) and working WhatsApp summary button.
   - Click a cake in the **Custom Cakes** gallery and submit a test Custom Cake inquiry (`TBC-...`).
2. Open `admin.html`:
   - Log in with the email and password created in Step 5.
   - Confirm both your test regular order and custom cake inquiry appear in **Orders Management** (newest first).
   - Change an order's status dropdown (e.g., `Pending` → `Confirmed` → `Cooking`) and refresh to confirm persistence.
   - Switch to **Menu / Food Cards**, click **Add New Food Card**, upload a test image (uploads directly to Supabase Storage `food-images`), save it, and confirm it appears immediately on `index.html`.
   - Test editing and deleting your test dish.

---

## Step 8: Deploy Online for Free (Static Hosting)

Because TasteBuzz uses pure **HTML, CSS, Vanilla JS, Tailwind CDN, and Supabase**, it deploys in under 2 minutes with zero build step:

### Option A: Netlify (Drag & Drop or Git)
1. Sign in at [https://netlify.com](https://netlify.com).
2. Click **Add new site** → **Deploy manually** and drag-and-drop your entire `tastebuzz` folder (or connect your GitHub repository with Build command blank and Publish directory `.`).
3. Your live URL (e.g., `https://tastebuzz-shibganj.netlify.app`) is ready instantly.

### Option B: Vercel
1. Push your project to GitHub.
2. Import the repository at [https://vercel.com/new](https://vercel.com/new) with Framework Preset set to **Other** and no build command.
3. Click **Deploy**.

### Option C: GitHub Pages
1. Push the `tastebuzz` folder to a GitHub repository.
2. Open **Settings** → **Pages** → **Build and deployment** → Source: **Deploy from a branch** → select `main` and `/ (root)` → **Save**.
3. Visit `https://<your-username>.github.io/<repo-name>/`.

### Final Step After Deploying
In your Supabase Dashboard, go to **Authentication** → **URL Configuration** and add your live website URL (e.g., `https://tastebuzz-shibganj.netlify.app`) to **Site URL** and **Redirect URLs**.
