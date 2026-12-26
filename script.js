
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

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"
});
googleProvider.addScope("email");
googleProvider.addScope("profile");

const LANDING_PAGE =
  "https://sites.google.com/view/eithel-d-pegarro/home";

// ELEMENTS
const messageBox = document.getElementById("message");
const signinForm = document.getElementById("signinForm");
const signupForm = document.getElementById("signupForm");
const signinTab = document.getElementById("signinTab");
const signupTab = document.getElementById("signupTab");
const rememberMe = document.getElementById("rememberMe");

const googleButtons = [
  document.getElementById("googleSignin"),
  document.getElementById("googleSignup")
];

let redirectStarted = false;
let googleBusy = false;

// MESSAGE DISPLAY
function showMessage(message, type = "error") {
  if (!messageBox) return;

  messageBox.textContent = message;
  messageBox.style.display = "block";

  if (type === "success") {
    messageBox.style.color = "#47734f";
    messageBox.style.borderLeftColor = "#47734f";
  } else {
    messageBox.style.color = "#a33d32";
    messageBox.style.borderLeftColor = "#a33d32";
  }
}

function hideMessage() {
  if (messageBox) {
    messageBox.style.display = "none";
  }
}

// LOADING STATE
function setLoading(button, loading, loadingText, normalText) {
  if (!button) return;

  button.disabled = loading;
  button.textContent = loading ? loadingText : normalText;
}

// ERROR HANDLING
function getErrorMessage(error) {
  const errors = {
    "auth/email-already-in-use":
      "This email already has an account. Please sign in instead.",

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
      "Your browser blocked the Google sign-in popup. Allow popups and try again.",

    "auth/unauthorized-domain":
      "This Vercel domain is not authorized in Firebase Authentication.",

    "auth/operation-not-allowed":
      "Google or Email sign-in is not enabled in Firebase Authentication.",

    "auth/network-request-failed":
      "Network error. Please check your internet connection.",

    "auth/account-exists-with-different-credential":
      "An account already exists with this email using another sign-in method.",

    "auth/too-many-requests":
      "Too many attempts. Please try again later."
  };

  console.error("Firebase authentication error:", error.code, error.message);

  return errors[error.code] ||
    "Authentication failed. " + (error.message || "Please try again.");
}

// REDIRECT
function redirectToLanding() {
  if (redirectStarted) return;

  redirectStarted = true;

  showMessage(
    "Welcome to ÉCLAT BEAUTY! Redirecting to homepage...",
    "success"
  );

  setTimeout(() => {
    window.location.replace(LANDING_PAGE);
  }, 900);
}

// PERSISTENCE
let persistenceReady = setPersistence(
  auth,
  rememberMe && rememberMe.checked
    ? browserLocalPersistence
    : browserSessionPersistence
);

persistenceReady.catch(error => {
  console.error("Persistence error:", error);
  showMessage(getErrorMessage(error));
});

// Keep Google buttons disabled until initial Firebase setup finishes.
// This also avoids waiting for persistence after the user clicks Google.
googleButtons.forEach(button => {
  if (button) button.disabled = true;
});

persistenceReady.then(() => {
  googleButtons.forEach(button => {
    if (button) button.disabled = false;
  });
}).catch(() => {
  googleButtons.forEach(button => {
    if (button) button.disabled = false;
  });
});

rememberMe?.addEventListener("change", async () => {
  googleButtons.forEach(button => {
    if (button) button.disabled = true;
  });

  try {
    persistenceReady = setPersistence(
      auth,
      rememberMe.checked
        ? browserLocalPersistence
        : browserSessionPersistence
    );

    await persistenceReady;
    showMessage("Your sign-in preference has been updated.", "success");
  } catch (error) {
    showMessage(getErrorMessage(error));
  } finally {
    googleButtons.forEach(button => {
      if (button) button.disabled = false;
    });
  }
});

// SWITCH SIGN IN / SIGN UP
function showTab(tab) {
  hideMessage();

  if (tab === "signup") {
    signupForm.style.display = "block";
    signinForm.style.display = "none";

    signupTab.classList.add("active");
    signinTab.classList.remove("active");

    document.getElementById("formHeading").textContent =
      "Create Your Account";

    document.getElementById("formDescription").textContent =
      "Join ÉCLAT BEAUTY and discover your own expression of beauty.";
  } else {
    signinForm.style.display = "block";
    signupForm.style.display = "none";

    signinTab.classList.add("active");
    signupTab.classList.remove("active");

    document.getElementById("formHeading").textContent =
      "Welcome Back";

    document.getElementById("formDescription").textContent =
      "Sign in to your account and continue your beauty journey.";
  }
}

signinTab?.addEventListener("click", () => showTab("signin"));
signupTab?.addEventListener("click", () => showTab("signup"));

// PASSWORD SHOW / HIDE
document.querySelectorAll(".toggle-password").forEach(button => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target);

    if (!input) return;

    const show = input.type === "password";
    input.type = show ? "text" : "password";
    button.textContent = show ? "HIDE" : "SHOW";
  });
});

// EMAIL SIGN UP
signupForm?.addEventListener("submit", async event => {
  event.preventDefault();
  hideMessage();

  const fullname = document.getElementById("fullname").value.trim();
  const email = document.getElementById("signupEmail").value.trim();
  const password = document.getElementById("signupPassword").value;
  const confirmPassword = document.getElementById("confirmPassword").value;
  const button = document.getElementById("signupBtn");

  if (!fullname || !email || !password || !confirmPassword) {
    showMessage("Please complete all required fields.");
    return;
  }

  if (password.length < 6) {
    showMessage("Your password must contain at least 6 characters.");
    return;
  }

  if (password !== confirmPassword) {
    showMessage("Your passwords do not match.");
    return;
  }

  setLoading(button, true, "PLEASE WAIT...", "CREATE ACCOUNT");

  try {
    await persistenceReady;

    const credential = await createUserWithEmailAndPassword(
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
    setLoading(button, false, "PLEASE WAIT...", "CREATE ACCOUNT");
  }
});

// EMAIL SIGN IN
signinForm?.addEventListener("submit", async event => {
  event.preventDefault();
  hideMessage();

  const email = document.getElementById("signinEmail").value.trim();
  const password = document.getElementById("signinPassword").value;
  const button = document.getElementById("signinBtn");

  if (!email || !password) {
    showMessage("Please enter your email and password.");
    return;
  }

  setLoading(button, true, "PLEASE WAIT...", "SIGN IN");

  try {
    await persistenceReady;

    await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    redirectToLanding();

  } catch (error) {
    showMessage(getErrorMessage(error));
    setLoading(button, false, "PLEASE WAIT...", "SIGN IN");
  }
});

// GOOGLE SIGN IN AND SIGN UP
async function googleLogin(button) {
  if (googleBusy || redirectStarted) return;

  googleBusy = true;
  hideMessage();

  googleButtons.forEach(item => {
    if (item) item.disabled = true;
  });

  button.textContent = "CONNECTING TO GOOGLE...";

  try {
    // Start the popup immediately from the user's click.
    // Do not await another operation before opening it.
    const popupPromise = signInWithPopup(auth, googleProvider);

    const result = await popupPromise;

    if (!result || !result.user) {
      throw new Error("Google authentication did not return a user.");
    }

    console.log("Google authentication successful:", result.user.uid);

    redirectToLanding();

  } catch (error) {
    showMessage(getErrorMessage(error));

    googleBusy = false;

    googleButtons.forEach((item, index) => {
      if (!item) return;

      item.disabled = false;
      item.innerHTML =
        '<span class="google-icon">G</span>' +
        'Continue with Google';
    });
  }
}

document.getElementById("googleSignin")?.addEventListener("click", event => {
  event.preventDefault();
  googleLogin(event.currentTarget);
});

document.getElementById("googleSignup")?.addEventListener("click", event => {
  event.preventDefault();
  googleLogin(event.currentTarget);
});

// FORGOT PASSWORD
document.getElementById("forgotPassword")?.addEventListener("click", async event => {
  event.preventDefault();
  hideMessage();

  const email = document.getElementById("signinEmail").value.trim();

  if (!email) {
    showMessage("Please enter your email address first.");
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

console.log("ÉCLAT BEAUTY authentication initialized.");
