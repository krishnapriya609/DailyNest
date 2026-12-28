
import { useEffect, useState } from "react";

import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "firebase/auth";

import { auth } from "./firebase";

import CustomerHome from "./CustomerHome";
import ProductManagement from "./ProductManagement";
import RestockManagement from "./RestockManagement";
import ShopDetails from "./ShopDetails";

import "./App.css";

function App() {
  // Authentication states
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Controls whether the admin login page is displayed
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  // Controls which admin page is displayed
  const [adminPage, setAdminPage] = useState("dashboard");

  // Check whether an admin is already logged in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  // Admin login function
  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      setAdminPage("dashboard");
    } catch (err) {
      setError("Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Admin logout function
  const handleLogout = async () => {
    try {
      await signOut(auth);

      setEmail("");
      setPassword("");
      setShowAdminLogin(false);
      setAdminPage("dashboard");
    } catch (err) {
      setError("Unable to log out. Please try again.");
    }
  };

  // ----------------------------------
  // ADMIN DASHBOARD
  // ----------------------------------

  if (user) {
    return (
      <div className="dashboard">

        {/* Navigation Bar */}
        <nav className="navbar">
          <h2>DailyNest</h2>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </nav>

        <main className="dashboard-content">

          {/* Main Dashboard */}
          {adminPage === "dashboard" && (
            <>
              <h1>Welcome to DailyNest!</h1>

              <p>
                Manage your general store from one place.
              </p>

              <div className="dashboard-grid">

                {/* Products Card */}
                <button
                  className="dashboard-card"
                  onClick={() => setAdminPage("products")}
                >
                  <h3>Products</h3>

                  <p>
                    Manage products, prices and stock.
                  </p>

                  <span>Manage Products →</span>
                </button>

                {/* Restock List Card */}
                <button
                  className="dashboard-card"
                  onClick={() => setAdminPage("restock")}
                >
                  <h3>Restock List</h3>

                  <p>
                    Check products that need restocking.
                  </p>

                  <span>View Restock List →</span>
                </button>

                {/* Shop Details Card */}
                <button
                  className="dashboard-card"
                  onClick={() => setAdminPage("shop")}
                >
                  <h3>Shop Details</h3>

                  <p>
                    Update shop information and opening hours.
                  </p>

                  <span>Edit Shop Details →</span>
                </button>

                {/* Payments Card */}
                <button
                  className="dashboard-card"
                  onClick={() => setAdminPage("payments")}
                >
                  <h3>Payments</h3>

                  <p>
                    Manage your UPI payment information.
                  </p>

                  <span>Manage Payments →</span>
                </button>

              </div>
            </>
          )}

          {/* Back to Dashboard Button */}
          {adminPage !== "dashboard" && (
            <button
              className="admin-back-btn"
              onClick={() => setAdminPage("dashboard")}
            >
              ← Back to Dashboard
            </button>
          )}

          {/* Products Management Page */}
          {adminPage === "products" && (
            <ProductManagement />
          )}

          {/* Restock Management Page */}
          {adminPage === "restock" && (
            <RestockManagement />
          )}

          {/* Shop Details Page */}
          {adminPage === "shop" && (
            <ShopDetails />
          )}

          {/* Payments Page */}
          {adminPage === "payments" && (
            <ShopDetails />
          )}

        </main>
      </div>
    );
  }

  // ----------------------------------
  // CUSTOMER HOME PAGE
  // ----------------------------------

  if (!user && !showAdminLogin) {
    return (
      <CustomerHome
        onAdminLogin={() => setShowAdminLogin(true)}
      />
    );
  }

  // ----------------------------------
  // ADMIN LOGIN PAGE
  // ----------------------------------

  return (
    <div className="login-page">

      <div className="login-card">

        <h1 className="logo">
          DailyNest
        </h1>

        <p className="tagline">
          Everything You Need, Every Day.
        </p>

        <div className="store-icon">
          🏪
        </div>

        <h2>Admin Login</h2>

        <p className="subtitle">
          Sign in to manage your store
        </p>

        {/* Login Error */}
        {error && (
          <p className="error">
            {error}
          </p>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin}>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        {/* Back to Customer Website */}
        <button
          type="button"
          className="back-to-store"
          onClick={() => {
            setShowAdminLogin(false);
            setError("");
          }}
        >
          ← Back to Store
        </button>

        <p className="footer-text">
          Authorized store administrator only.
        </p>

      </div>
    </div>
  );
}

export default App;
