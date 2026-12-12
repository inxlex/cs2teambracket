// Add the Firebase web app settings here.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDaqnVrXUJPZxpcaJC012Ke8fJ4y4sgwCE",
  authDomain: "mfnhs-scoreboard.firebaseapp.com",
  databaseURL: "https://mfnhs-scoreboard-default-rtdb.asia-southeast1.firebasedatabase.app/",
  projectId: "mfnhs-scoreboard",
  storageBucket: "mfnhs-scoreboard.firebasestorage.app",
  messagingSenderId: "880017762816",
  appId: "1:880017762816:web:e0b300513769dfcdbb86e5"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const auth = getAuth(app);
