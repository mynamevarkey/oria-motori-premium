/**
 * Oria Motori - Production API Configuration
 * This file centralizes the backend connection for Vercel/Railway deployment.
 */
const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:8000'
    : 'https://oria-motori-production.up.railway.app'; // Replace this after your Railway deployment is live

console.log("🔗 Oria Motori Engine: Connected to", API_BASE_URL);
