import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA53wXttL8vku3eBnq7M3NailWmAOjGJjg",
  authDomain: "redvsblue-49d6a.firebaseapp.com",
  projectId: "redvsblue-49d6a",
  storageBucket: "redvsblue-49d6a.firebasestorage.app",
  messagingSenderId: "838178447605",
  appId: "1:838178447605:web:b0465f3b1f27b0ec0ea5bc",
  measurementId: "G-38TN47PWHY",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
