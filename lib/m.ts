// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDyjb8_7-REqD7ZIs72SrjgKx8OgKZVtNU",
  authDomain: "eventflow-check-in1.firebaseapp.com",
  projectId: "eventflow-check-in1",
  storageBucket: "eventflow-check-in1.firebasestorage.app",
  messagingSenderId: "660653177009",
  appId: "1:660653177009:web:5158e4751ab0b2076c8a90",
  measurementId: "G-5RB7SPXVQL"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);