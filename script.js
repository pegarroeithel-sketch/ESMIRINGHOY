
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyDQ4kgqEX68i1jm59OeaiZMxzoOy3Y9WA0",
  authDomain: "esmiringhoy-3e1da.firebaseapp.com",
  projectId: "esmiringhoy-3e1da",
  storageBucket: "esmiringhoy-3e1da.firebasestorage.app",
  messagingSenderId: "264475212360",
  appId: "1:264475212360:web:e07c8fec3c278d3976367d",
  measurementId: "G-YE362HXMQ6"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

const LANDING_PAGE =
  "https://sites.google.com/view/eithel-d-pegarro/home";

// ELEMENTS
const signupForm = document.getElementById("signupForm");
const fullnameInput = document.getElementById("fullname");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");
const googleButton = document.getElementById("googleSignup");
const message = document.getElementById("message");
const signupButton = document.getElementById("signupBtn");

// SHOW MESSAGE
function showMessage(text, color = "#b8955b") {
  if (message) {
    message.textContent = text;
    message.style.color = color;
  }
}

// REDIRECT AFTER SUCCESS
function redirectHome() {
  showMessage("Welcome to ÉCLAT! Redirecting...", "#b8955b");

  setTimeout(() => {
    window.location.replace(LANDING_PAGE);
  }, 1200);
}

// EMAIL SIGNUP
if (signupForm) {
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const fullname = fullnameInput?.value.trim();
    const email = emailInput?.value.trim();
    const password = passwordInput?.value;
    const confirmPassword = confirmPasswordInput?.value;

    if (!fullname || !email || !password || !confirmPassword) {
      showMessage("Please complete all fields.", "#c94b4b");
      return;
    }

    if (password !== confirmPassword) {
      showMessage("Passwords do not match.", "#c94b4b");
      return;
    }

    if (password.length < 6) {
      showMessage("Password must be at least 6 characters.", "#c94b4b");
      return;
    }

    try {
      if (signupButton) {
        signupButton.disabled = true;
        signupButton.textContent = "CREATING ACCOUNT...";
      }

      const userCredential =
        await createUserWithEmailAndPassword(auth, email, password);

      await updateProfile(userCredential.user, {
        displayName: fullname
      });

      redirectHome();

    } catch (error) {
      console.error("Signup error:", error);

      const errors = {
        "auth/email-already-in-use":
          "This email already has an account. Please sign in.",
        "auth/invalid-email":
          "Please enter a valid email address.",
        "auth/weak-password":
          "Please choose a stronger password.",
        "auth/network-request-failed":
          "Network error. Please check your internet connection."
      };

      showMessage(
        errors[error.code] || "Signup failed. Please try again.",
        "#c94b4b"
      );

      if (signupButton) {
        signupButton.disabled = false;
        signupButton.textContent = "SIGN UP";
      }
    }
  });
}

// GOOGLE SIGNUP
if (googleButton) {
  googleButton.addEventListener("click", async () => {
    try {
      googleButton.disabled = true;
      showMessage("Connecting to Google...");

      await signInWithPopup(auth, googleProvider);

      redirectHome();

    } catch (error) {
      console.error("Google signup error:", error);

      showMessage(
        error.code === "auth/popup-closed-by-user"
          ? "Google sign-in was cancelled."
          : "Google sign-in failed. Please try again.",
        "#c94b4b"
      );

      googleButton.disabled = false;
    }
  });
}
