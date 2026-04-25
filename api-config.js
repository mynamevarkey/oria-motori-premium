/**
 * Oria Motori - Production API Configuration
 * This file centralizes the backend connection for Vercel/Railway deployment.
 */
const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:8000'
    : 'https://oria-motori-production.up.railway.app';

window.IS_STATIC_MODE = window.location.hostname.includes('github.io') || window.location.hostname.includes('vercel.app');

if (window.IS_STATIC_MODE) {
    console.log("🚀 Oria Motori: Running in Static Navigation Mode (GitHub Pages)");
} else {
    console.log("🔗 Oria Motori Engine: Connected to", API_BASE_URL);
}
