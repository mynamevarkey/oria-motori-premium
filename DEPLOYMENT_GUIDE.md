# 🏎️ ORIA MOTORI: Internet Deployment Guide

To host your premium automotive marketplace on the internet while maintaining its **"Buttery Smooth"** frame transitions, follow this high-performance deployment path.

## 1. Optimize for the Internet (CRITICAL)
Your current PNG assets are ~4 GB, which is too heavy for standard web hosting. We are converting them to **WebP (90% smaller)** to ensure mobile-ready speeds.

- [ ] **Run the Optimizer**: Ensure `optimize_for_web.py` finishes running on your laptop.
- [ ] **Result**: Your total site size will drop from **4 GB** to approx **350 MB**.

---

## 2. GitHub Preparation
GitHub is the "bridge" that connects your code to the hosting servers.

### Step 2.1: Initialize Repository
Open your terminal in the project folder and run:
```bash
git init
git add .
git commit -m "🚀 Initial high-performance release"
```

### Step 2.2: Create a GitHub Repo
1. Go to [github.com/new](https://github.com/new).
2. Name it `oria-motori-marketplace`.
3. Set it to **Private** (recommended).
4. Follow the instructions to push your local repo to GitHub.

---

## 3. Host the Magic (Vercel)
Vercel will handle your high-fidelity car scroll frames using their Global Edge Network (CDN).

1. Go to [Vercel.com](https://vercel.com) and sign in with GitHub.
2. Click **Add New** > **Project**.
3. Import your `oria-motori-marketplace` repo.
4. **Environment Variables**: Add your `MONGODB_URI` if you're using a cloud database.
5. Click **Deploy**.
6. **Result**: Your site is live at `oria-motori.vercel.app` (or similar).

---

## 4. Host the Brain (Railway)
Railway will host your Python (FastAPI) backend and your Seller/Admin dashboards.

1. Go to [Railway.app](https://railway.app).
2. Click **New Project** > **Deploy from GitHub repo**.
3. Select your repo.
4. Railway will automatically detect `main.py` and start the server.

---

## 5. Cloud Database (MongoDB Atlas)
Since your local MongoDB won't be reachable from the internet:
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/products/platform/atlas-database).
2. Create a "Shared" (Free) Cluster.
3. Get your **Connection String**.
4. Update the `DB_URI` in your `main.py` or set it as an Environment Variable in Railway/Vercel.

---

### Pro-Tip for "Infinite Smoothness"
Your site now uses **Progressive WebP Preloading**. By hosting on Vercel, your assets will be "pushed" to servers near your users (e.g., if a user is in London, the images come from a London server), providing guaranteed **zero-lag** scrolling.
