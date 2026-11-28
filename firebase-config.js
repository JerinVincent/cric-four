/**
 * firebase-config.js — Cric Four Firebase Configuration
 *
 * HOW TO FILL THIS IN
 * ───────────────────
 * 1. Go to https://console.firebase.google.com
 * 2. Create a project (or use an existing one).
 * 3. Add a Web App (</> icon on the project overview page).
 * 4. Firebase shows you a config object — paste the values below.
 * 5. In the Firebase console:
 *      - Realtime Database → Create database (start in test mode, then apply database.rules.json)
 *      - Authentication → Sign-in method → Anonymous → Enable
 *
 * SECURITY NOTE
 * ─────────────
 * The Firebase *web* config (apiKey, projectId, etc.) is intentionally
 * public — it identifies your project, not authenticates you. Security
 * comes from Firebase Security Rules (see database.rules.json).
 * Never commit server-side service-account keys or admin SDK credentials.
 *
 * GITHUB PAGES
 * ─────────────
 * This file IS committed. That is correct and safe for Firebase web configs.
 * See: https://firebase.google.com/docs/projects/api-keys
 */

// ─── REPLACE EVERY VALUE BELOW WITH YOUR OWN ────────────────────────────────
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDM75J37CWTM7c2dW5fxwJDP8pZUWug1X0",
  authDomain: "cric-four.firebaseapp.com",
  databaseURL: "https://cric-four-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "cric-four",
  storageBucket: "cric-four.firebasestorage.app",
  messagingSenderId: "837172958040",
  appId: "1:837172958040:web:abb5f0cff9286bd3184b2d",
  measurementId: "G-EFJ4XL9Y8W"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
