```javascript
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  sendPasswordResetEmail,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// =====================================
// FIREBASE CONFIGURATION
// =====================================

const firebaseConfig = {
  apiKey: "AIzaSyDQ4kgqEX68i1jm59OeaiZMxzoOy3Y9WA0",
  authDomain: "esmiringhoy-3e1da.firebaseapp.com",
  projectId: "esmiringhoy-3e1da",
  storageBucket: "esmiringhoy-3e1da.firebasestorage.app",
  messagingSenderId: "264475212360",
  appId: "1:264475212360:web:e07c8fec3c278d3976367d",
  measurementId: "G-YE362HXMQ6"
};

// =====================================
// INITIALIZE FIREBASE
// =====================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

// =====================================
// WEBSITE URLS
// =====================================

const LANDING_PAGE =
  "https://sites.google.com/view/eithel-d-pegarro/home";

// =====================================
// MESSAGE HANDLER
// =====================================

function showMessage(message, type = "error") {
  const box = document.getElementById("message");

  if (!box) {
    console.log(message);
    return;
  }

  box.textContent = message;
  box.style.display = "block";

  box.style.color =
    type === "success" ? "#47734f" : "#a33d32";
}

// =====================================
// BUTTON LOADING
// =====================================

function setLoading(button, loading, originalText) {
  if (!button) return;

  button.disabled = loading;

  if (loading) {
    button.dataset.originalText = originalText;
    button.textContent = "PLEASE WAIT...";
  } else {
    button.textContent =
      button.dataset.originalText || originalText;
  }
}

// =====================================
// REDIRECT HANDLER
// =====================================

let redirectStarted = false;

function redirectToLanding() {
  if (redirectStarted) return;

  redirectStarted = true;

  showMessage(
    "Welcome to ÉCLAT BEAUTY! Redirecting...",
    "success"
  );

  // Replace the authentication page in browser history.
  // No unnecessary waiting period.
  window.location.replace(LANDING_PAGE);
}

// =====================================
// ERROR HANDLER
// =====================================

function getErrorMessage(error) {
  console.error("Firebase Authentication Error:", error);

  const errors = {
    "auth/email-already-in-use":
      "This email already has an account. Please sign in.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Your password must contain at least 6 characters.",

    "auth/invalid-credential":
      "Incorrect email or password.",

    "auth/user-not-found":
      "No account was found with this email.",

    "auth/wrong-password":
      "Incorrect password.",

    "auth/popup-closed-by-user":
      "Google sign-in was cancelled.",

    "auth/popup-blocked":
      "Your browser blocked the Google sign-in popup.",

    "auth/unauthorized-domain":
      "Your Vercel domain is not authorized in Firebase.",

    "auth/operation-not-allowed":
      "This sign-in method is not enabled in Firebase.",

    "auth/network-request-failed":
      "Network error. Please check your connection.",

    "auth/cancelled-popup-request":
      "Another Google sign-in window is already open.",

    "auth/account-exists-with-different-credential":
      "An account already exists with another sign-in method."
  };

  return errors[error.code] ||
    "Authentication failed. " + error.message;
}

// =====================================
// AUTHENTICATION PERSISTENCE
// =====================================

const rememberMe = document.getElementById("rememberMe");

async function applyPersistence() {
  const persistence =
    rememberMe && !rememberMe.checked
      ? browserSessionPersistence
      : browserLocalPersistence;

  await setPersistence(auth, persistence);
}

// =====================================
// SIGN UP
// =====================================

const signupForm = document.getElementById("signupForm");

signupForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (redirectStarted) return;

  const fullname =
    document.getElementById("fullname").value.trim();

  const email =
    document.getElementById("signupEmail").value.trim();

  const password =
    document.getElementById("signupPassword").value;

  const confirmPassword =
    document.getElementById("confirmPassword").value;

  const button = document.getElementById("signupBtn");

  if (!fullname || !email || !password || !confirmPassword) {
    showMessage("Please complete all required fields.");
    return;
  }

  if (password.length < 6) {
    showMessage("Password must contain at least 6 characters.");
    return;
  }

  if (password !== confirmPassword) {
    showMessage("Your passwords do not match.");
    return;
  }

  setLoading(button, true, "CREATE ACCOUNT");

  try {
    await applyPersistence();

    const credential =
      await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

    await updateProfile(credential.user, {
      displayName: fullname
    });

    redirectToLanding();

  } catch (error) {
    showMessage(getErrorMessage(error));
    setLoading(button, false, "CREATE ACCOUNT");
  }
});

// =====================================
// EMAIL SIGN IN
// =====================================

const signinForm = document.getElementById("signinForm");

signinForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (redirectStarted) return;

  const email =
    document.getElementById("signinEmail").value.trim();

  const password =
    document.getElementById("signinPassword").value;

  const button = document.getElementById("signinBtn");

  if (!email || !password) {
    showMessage("Please enter your email and password.");
    return;
  }

  setLoading(button, true, "SIGN IN");

  try {
    await applyPersistence();

    const credential =
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

    if (credential.user) {
      redirectToLanding();
    }

  } catch (error) {
    showMessage(getErrorMessage(error));
    setLoading(button, false, "SIGN IN");
  }
});

// =====================================
// GOOGLE SIGN IN / SIGN UP
// =====================================

let googleLoginInProgress = false;

async function googleLogin(button) {
  if (googleLoginInProgress || redirectStarted) return;

  googleLoginInProgress = true;

  setLoading(button, true, "CONTINUE WITH GOOGLE");

  try {
    await applyPersistence();

    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    // Verify that Firebase returned an authenticated user.
    if (!result || !result.user || !result.user.uid) {
      throw new Error("Google authentication was not completed.");
    }

    console.log(
      "Google authentication successful:",
      result.user.email
    );

    redirectToLanding();

  } catch (error) {
    googleLoginInProgress = false;

    showMessage(getErrorMessage(error));

    setLoading(button, false, "CONTINUE WITH GOOGLE");
  }
}

// Google Sign Up button

const googleSignup = document.getElementById("googleSignup");

googleSignup?.addEventListener("click", (event) => {
  event.preventDefault();
  googleLogin(googleSignup);
});

// Google Sign In button

const googleSignin = document.getElementById("googleSignin");

googleSignin?.addEventListener("click", (event) => {
  event.preventDefault();
  googleLogin(googleSignin);
});

// =====================================
// FORGOT PASSWORD
// =====================================

const forgotPassword =
  document.getElementById("forgotPassword");

forgotPassword?.addEventListener("click", async (event) => {
  event.preventDefault();

  const email =
    document.getElementById("signinEmail").value.trim();

  if (!email) {
    showMessage("Enter your email address first.");
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);

    showMessage(
      "Password reset instructions have been sent to your email.",
      "success"
    );

  } catch (error) {
    showMessage(getErrorMessage(error));
  }
});

// =====================================
// INITIALIZATION
// =====================================

console.log(
  "ÉCLAT BEAUTY Firebase authentication is ready."
);
```
