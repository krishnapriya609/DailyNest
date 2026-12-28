
import { useEffect, useState } from "react";
import {
  collection,
  doc,
  onSnapshot
} from "firebase/firestore";

import { db } from "./firebase";
import "./CustomerHome.css";

const categories = [
  "All",
  "Stationery",
  "Groceries & Snacks",
  "Personal Care",
  "Household Essentials"
];

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

function CustomerHome({ onAdminLogin }) {
  const [products, setProducts] = useState([]);
  const [shop, setShop] = useState(null);

  const [currentPage, setCurrentPage] = useState("home");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [productError, setProductError] = useState("");
  const [shopError, setShopError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeProducts = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        const productList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data()
        }));

        setProducts(productList);
        setProductError("");
        setLoading(false);
      },
      (error) => {
        console.error("Products error:", error);
        setProductError("Unable to load products. Please try again later.");
        setLoading(false);
      }
    );

    const unsubscribeShop = onSnapshot(
      doc(db, "shopDetails", "main"),
      (snapshot) => {
        setShop(snapshot.exists() ? snapshot.data() : null);
        setShopError("");
      },
      (error) => {
        console.error("Shop details error:", error);
        setShopError("Unable to load shop information.");
      }
    );

    return () => {
      unsubscribeProducts();
      unsubscribeShop();
    };
  }, []);

  const filteredProducts = products.filter((product) => {
    const matchesSearch = (product.name || "")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const featuredProducts = products.slice(0, 4);

  const validMapLink =
    shop?.mapLink?.startsWith("https://") ||
    shop?.mapLink?.startsWith("http://");

  const validQrLink =
    shop?.qrImageUrl?.startsWith("https://") ||
    shop?.qrImageUrl?.startsWith("http://");

  const navigateTo = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const renderProductCard = (product) => (
    <article className="customer-product-card" key={product.id}>
      {product.imageUrl ? (
        <img
          src={product.imageUrl}
          alt={product.name}
          className="customer-product-image"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      ) : (
        <div className="product-image-placeholder">
          {product.category === "Stationery" ? "📚" :
           product.category === "Groceries & Snacks" ? "🛒" :
           product.category === "Personal Care" ? "🧴" : "🏠"}
        </div>
      )}

      <div className="customer-product-info">
        <span className="product-category">
          {product.category}
        </span>

        <h3>{product.name}</h3>

        <p className="customer-product-price">
          ₹{Number(product.price || 0).toFixed(2)}
        </p>

        <span
          className={
            Number(product.quantity) > 0
              ? "in-stock"
              : "out-of-stock"
          }
        >
          {Number(product.quantity) > 0
            ? `${product.quantity} available`
            : "Out of stock"}
        </span>
      </div>
    </article>
  );

  return (
    <div className="customer-page">

      {/* Navigation */}
      <header className="customer-navbar">
        <button
          className="customer-logo"
          onClick={() => navigateTo("home")}
        >
          DailyNest
        </button>

        <nav className="customer-nav-links">
          <button
            className={currentPage === "home" ? "nav-active" : ""}
            onClick={() => navigateTo("home")}
          >
            Home
          </button>

          <button
            className={currentPage === "products" ? "nav-active" : ""}
            onClick={() => navigateTo("products")}
          >
            Products
          </button>

          <button
            className={currentPage === "shop" ? "nav-active" : ""}
            onClick={() => navigateTo("shop")}
          >
            Shop Details
          </button>

          <button
            className={currentPage === "payments" ? "nav-active" : ""}
            onClick={() => navigateTo("payments")}
          >
            Payments
          </button>

          <button
            className="admin-login-nav"
            onClick={onAdminLogin}
          >
            Admin Login
          </button>
        </nav>
      </header>

      {/* HOME PAGE */}
      {currentPage === "home" && (
        <>
          <section className="customer-hero">
            <div className="hero-content">
              <p className="hero-small">WELCOME TO DAILYNEST</p>

              <h1>
                Everything You Need,
                <span> Every Day.</span>
              </h1>

              <p className="hero-description">
                Your neighbourhood store for everyday essentials,
                groceries, stationery and more.
              </p>

              <button
                className="shop-now-btn"
                onClick={() => navigateTo("products")}
              >
                Explore Products →
              </button>
            </div>
          </section>

          <section className="home-intro">
            <p className="section-small">YOUR EVERYDAY STORE</p>
            <h2>Welcome to DailyNest</h2>

            <p>
              From stationery and groceries to personal care and
              household essentials, find what you need in one place.
            </p>

            <button
              className="secondary-page-btn"
              onClick={() => navigateTo("shop")}
            >
              Know More About Our Shop
            </button>
          </section>

          <section className="featured-section">
            <div className="section-heading">
              <p className="section-small">A LITTLE LOOK</p>
              <h2>Featured Products</h2>
              <p>Explore some of the products available at our store.</p>
            </div>

            {loading ? (
              <p className="product-message">Loading products...</p>
            ) : productError ? (
              <p className="product-message error-message">
                {productError}
              </p>
            ) : featuredProducts.length === 0 ? (
              <p className="product-message">
                Products will be displayed here soon.
              </p>
            ) : (
              <div className="customer-product-grid">
                {featuredProducts.map(renderProductCard)}
              </div>
            )}

            <button
              className="shop-now-btn featured-button"
              onClick={() => navigateTo("products")}
            >
              View All Products →
            </button>
          </section>
        </>
      )}

      {/* PRODUCTS PAGE */}
      {currentPage === "products" && (
        <section className="customer-products separate-page">
          <div className="section-heading">
            <p className="section-small">OUR STORE COLLECTION</p>
            <h1>Explore Our Products</h1>
            <p>
              Find your everyday essentials at DailyNest.
            </p>
          </div>

          <div className="product-search">
            <input
              type="search"
              placeholder="Search for a product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="category-filters">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  selectedCategory === category
                    ? "active-category"
                    : ""
                }
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="product-message">Loading products...</p>
          ) : productError ? (
            <p className="product-message error-message">
              {productError}
            </p>
          ) : filteredProducts.length === 0 ? (
            <p className="product-message">
              No products found. Try another search or category.
            </p>
          ) : (
            <div className="customer-product-grid">
              {filteredProducts.map(renderProductCard)}
            </div>
          )}
        </section>
      )}

      {/* SHOP DETAILS PAGE */}
      {currentPage === "shop" && (
        <section className="customer-shop-info separate-page">
          <div className="section-heading">
            <p className="section-small">VISIT US</p>
            <h1>Shop Details</h1>
            <p>We look forward to seeing you at DailyNest.</p>
          </div>

          {shopError && (
            <p className="product-message error-message">
              {shopError}
            </p>
          )}

          <div className="shop-info-grid">

            <div className="shop-info-card">
              <h3>Shop Information</h3>

              <p>
                <strong>Name:</strong>{" "}
                {shop?.shopName || "DailyNest"}
              </p>

              <p>
                <strong>About:</strong>{" "}
                {shop?.description || "Your everyday neighbourhood store."}
              </p>

              <p>
                <strong>Contact:</strong>{" "}
                {shop?.phone || "Contact details not added yet."}
              </p>

              <p>
                <strong>Address:</strong>{" "}
                {shop?.address || "Address not added yet."}
              </p>

              {shop?.phone && (
                <a
                  href={`tel:${shop.phone}`}
                  className="directions-btn"
                >
                  Call Our Shop
                </a>
              )}

              {validMapLink && (
                <a
                  href={shop.mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="directions-btn"
                >
                  Get Directions
                </a>
              )}
            </div>

            <div className="shop-info-card">
              <h3>Opening Hours</h3>

              {days.map((day) => {
                const hours = shop?.openingHours?.[day];

                return (
                  <div className="customer-hours-row" key={day}>
                    <strong>{day}</strong>

                    <span>
                      {!hours
                        ? "Hours not updated"
                        : hours.closed
                          ? "Closed"
                          : `${hours.open || "--:--"} – ${hours.close || "--:--"}`}
                    </span>
                  </div>
                );
              })}
            </div>

          </div>
        </section>
      )}

      {/* PAYMENTS PAGE */}
      {currentPage === "payments" && (
        <section className="payment-page separate-page">
          <div className="section-heading">
            <p className="section-small">QUICK AND EASY</p>
            <h1>UPI Payments</h1>
            <p>Use the payment details below to pay DailyNest.</p>
          </div>

          <div className="payment-page-card">
            <h2>Pay DailyNest</h2>

            <p>
              Scan the QR code using your preferred UPI app.
            </p>

            {validQrLink ? (
              <img
                src={shop.qrImageUrl}
                alt="DailyNest UPI payment QR code"
                className="payment-qr"
              />
            ) : (
              <div className="qr-placeholder">
                QR code will be available soon.
              </div>
            )}

            {shop?.upiId && (
              <div className="upi-details">
                <p><strong>UPI ID</strong></p>
                <p>{shop.upiId}</p>
              </div>
            )}

            {!shop?.upiId && !validQrLink && (
              <p>Payment information will be updated soon.</p>
            )}

            <p className="payment-note">
              Please verify the recipient name and amount before
              completing your payment.
            </p>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="customer-footer">
        <h2>DailyNest</h2>
        <p>Everything You Need, Every Day.</p>

        <div className="footer-links">
          <button onClick={() => navigateTo("home")}>Home</button>
          <button onClick={() => navigateTo("products")}>Products</button>
          <button onClick={() => navigateTo("shop")}>Shop Details</button>
          <button onClick={() => navigateTo("payments")}>Payments</button>
        </div>

        <small>
          © {new Date().getFullYear()} DailyNest. All rights reserved.
        </small>
      </footer>

    </div>
  );
}

export default CustomerHome;
