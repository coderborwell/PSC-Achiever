import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyC1hajPdyu69cDTY5mC-9V0ye4578Z5sLk",
  authDomain: "psc-achiever.firebaseapp.com",
  projectId: "psc-achiever",
  storageBucket: "psc-achiever.firebasestorage.app",
  messagingSenderId: "889065489342",
  appId: "1:889065489342:web:d5a0a7ddca959f544aefef",
  measurementId: "G-MQZRQQ70QZ"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

// Firestore instance
export const db = getFirestore(app);

// analytics
export const analytics = getAnalytics(app);

