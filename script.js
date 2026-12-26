
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// FIREBASE CONFIG
const firebaseConfig = {
  apiKey: "AIzaSyDQ4kgqEX68i1jm59OeaiZMxzoOy3Y9WA0",
  authDomain: "esmiringhoy-3e1da.firebaseapp.com",
  projectId: "esmiringhoy-3e1da",
  storageBucket: "esmiringhoy-3e1da.firebasestorage.app",
  messagingSenderId: "264475212360",
  appId: "1:264475212360:web:e07c8fec3c278d3976367d",
  measurementId: "G-YE362HXMQ6"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

const LANDING_PAGE = "https://sites.google.com/view/eithel-d-pegarro/home";

// ELEMENTS
const signupForm = document.getElementById("signupForm");
const signinForm = document.getElementById("signinForm");

const fullnameInput = document.getElementById("fullname");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");

const googleButton = document.getElementById("googleSignup");
const googleSigninButton = document.getElementById("googleSignin");

const signupButton = document.getElementById("signupBtn");
const signinButton = document.getElementById("signinBtn");

const message = document.getElementById("message");

// MESSAGE
function showMessage(text, color = "#b8955b") {
  if (message) {
    message.textContent = text;
    message.style.color = color;
  }
}

// REDIRECT
function redirectHome() {
  showMessage("Welcome to ÉCLAT! Redirecting...", "#b8955b");

  setTimeout(() => {
    window.location.replace(LANDING_PAGE);
  }, 1200);
}

// SIGN UP WITH EMAIL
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

      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(result.user, {
        displayName: fullname
      });

      redirectHome();

    } catch (error) {
      console.error(error);

      const errors = {
        "auth/email-already-in-use":
          "Account already exists. Please sign in.",
        "auth/invalid-email":
          "Please enter a valid email.",
        "auth/weak-password":
          "Password must be at least 6 characters.",
        "auth/network-request-failed":
          "Check your internet connection."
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

// SIGN IN WITH EMAIL
if (signinForm) {
  signinForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput?.value.trim();
    const password = passwordInput?.value;

    if (!email || !password) {
      showMessage("Enter your email and password.", "#c94b4b");
      return;
    }

    try {
      if (signinButton) {
        signinButton.disabled = true;
        signinButton.textContent = "SIGNING IN...";
      }

      await signInWithEmailAndPassword(auth, email, password);

      redirectHome();

    } catch (error) {
      console.error(error);

      const errors = {
        "auth/invalid-credential":
          "Incorrect email or password.",
        "auth/user-not-found":
          "No account found. Please sign up.",
        "auth/wrong-password":
          "Incorrect password.",
        "auth/invalid-email":
          "Please enter a valid email.",
        "auth/network-request-failed":
          "Check your internet connection."
      };

      showMessage(
        errors[error.code] || "Sign in failed. Please try again.",
        "#c94b4b"
      );

      if (signinButton) {
        signinButton.disabled = false;
        signinButton.textContent = "SIGN IN";
      }
    }
  });
}

// GOOGLE SIGN UP
if (googleButton) {
  googleButton.addEventListener("click", async () => {
    try {
      googleButton.disabled = true;
      showMessage("Connecting to Google...");

      await signInWithPopup(auth, googleProvider);
      redirectHome();

    } catch (error) {
      console.error(error);
      showMessage("Google sign up failed. Please try again.", "#c94b4b");
      googleButton.disabled = false;
    }
  });
}

// GOOGLE SIGN IN
if (googleSigninButton) {
  googleSigninButton.addEventListener("click", async () => {
    try {
      googleSigninButton.disabled = true;
      showMessage("Connecting to Google...");

      await signInWithPopup(auth, googleProvider);
      redirectHome();

    } catch (error) {
      console.error(error);
      showMessage("Google sign in failed. Please try again.", "#c94b4b");
      googleSigninButton.disabled = false;
    }
  });
}
