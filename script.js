
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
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

// LANDING PAGE
const LANDING_PAGE =
  "https://sites.google.com/view/eithel-d-pegarro/home";

// ELEMENTS
const signupForm = document.getElementById("signupForm");
const signinForm = document.getElementById("signinForm");

const fullnameInput = document.getElementById("fullname");
const signupEmail = document.getElementById("signupEmail");
const signupPassword = document.getElementById("signupPassword");
const confirmPassword = document.getElementById("confirmPassword");

const signinEmail = document.getElementById("signinEmail");
const signinPassword = document.getElementById("signinPassword");

const signupButton = document.getElementById("signupBtn");
const signinButton = document.getElementById("signinBtn");

const googleSignup = document.getElementById("googleSignup");
const googleSignin = document.getElementById("googleSignin");

const message = document.getElementById("message");

// MESSAGE FUNCTION
function showMessage(text, color = "#a78957") {
  if (message) {
    message.textContent = text;
    message.style.color = color;
  }
}

// SUCCESS REDIRECT
function redirectHome() {
  showMessage("Welcome to ÉCLAT! Redirecting...", "#a78957");

  setTimeout(() => {
    window.location.replace(LANDING_PAGE);
  }, 1200);
}

// SIGN UP WITH EMAIL
if (signupForm) {
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const fullname = fullnameInput.value.trim();
    const email = signupEmail.value.trim();
    const password = signupPassword.value;
    const confirm = confirmPassword.value;

    if (password !== confirm) {
      showMessage("Passwords do not match.", "#c94b4b");
      return;
    }

    if (password.length < 6) {
      showMessage("Password must be at least 6 characters.", "#c94b4b");
      return;
    }

    try {
      signupButton.disabled = true;
      signupButton.textContent = "CREATING ACCOUNT...";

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
      console.error("Signup error:", error);

      const errors = {
        "auth/email-already-in-use":
          "This email already has an account. Please sign in.",
        "auth/invalid-email":
          "Please enter a valid email address.",
        "auth/weak-password":
          "Password must be at least 6 characters.",
        "auth/network-request-failed":
          "Network error. Check your connection."
      };

      showMessage(
        errors[error.code] || "Signup failed. Please try again.",
        "#c94b4b"
      );

      signupButton.disabled = false;
      signupButton.textContent = "CREATE ACCOUNT";
    }
  });
}

// SIGN IN WITH EMAIL
if (signinForm) {
  signinForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = signinEmail.value.trim();
    const password = signinPassword.value;

    try {
      signinButton.disabled = true;
      signinButton.textContent = "SIGNING IN...";

      await signInWithEmailAndPassword(auth, email, password);

      redirectHome();

    } catch (error) {
      console.error("Signin error:", error);

      const errors = {
        "auth/invalid-credential":
          "Incorrect email or password.",
        "auth/user-not-found":
          "No account found. Please sign up.",
        "auth/wrong-password":
          "Incorrect password.",
        "auth/invalid-email":
          "Please enter a valid email address.",
        "auth/network-request-failed":
          "Network error. Check your connection."
      };

      showMessage(
        errors[error.code] || "Sign in failed. Please try again.",
        "#c94b4b"
      );

      signinButton.disabled = false;
      signinButton.textContent = "SIGN IN";
    }
  });
}

// GOOGLE SIGN UP
if (googleSignup) {
  googleSignup.addEventListener("click", async () => {
    try {
      googleSignup.disabled = true;
      showMessage("Connecting to Google...");

      await signInWithPopup(auth, googleProvider);

      redirectHome();

    } catch (error) {
      console.error("Google signup error:", error);

      showMessage(
        "Google authentication failed. Please try again.",
        "#c94b4b"
      );

      googleSignup.disabled = false;
    }
  });
}

// GOOGLE SIGN IN
if (googleSignin) {
  googleSignin.addEventListener("click", async () => {
    try {
      googleSignin.disabled = true;
      showMessage("Connecting to Google...");

      await signInWithPopup(auth, googleProvider);

      redirectHome();

    } catch (error) {
      console.error("Google signin error:", error);

      showMessage(
        "Google authentication failed. Please try again.",
        "#c94b4b"
      );

      googleSignin.disabled = false;
    }
  });
}
