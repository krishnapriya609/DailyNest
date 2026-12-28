
import { useEffect, useState } from "react";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from "firebase/firestore";

import { db } from "./firebase";
import "./ShopDetails.css";

const days = [
  "Monday", "Tuesday", "Wednesday", "Thursday",
  "Friday", "Saturday", "Sunday"
];

const defaultHours = Object.fromEntries(
  days.map((day) => [
    day,
    { closed: false, open: "08:00", close: "21:00" }
  ])
);

function ShopDetails() {
  const [details, setDetails] = useState({
    shopName: "DailyNest",
    description: "Everything You Need, Every Day.",
    phone: "",
    address: "",
    mapLink: "",
    upiId: "",
    qrImageUrl: "",
    openingHours: defaultHours
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadDetails = async () => {
      try {
        const snapshot = await getDoc(doc(db, "shopDetails", "main"));

        if (snapshot.exists()) {
          const data = snapshot.data();

          setDetails((previous) => ({
            ...previous,
            ...data,
            openingHours: {
              ...defaultHours,
              ...(data.openingHours || {})
            }
          }));
        }
      } catch (error) {
        setMessage("Unable to load shop details.");
      } finally {
        setLoading(false);
      }
    };

    loadDetails();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setDetails((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleHoursChange = (day, field, value) => {
    setDetails((previous) => ({
      ...previous,
      openingHours: {
        ...previous.openingHours,
        [day]: {
          ...previous.openingHours[day],
          [field]: value
        }
      }
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      await setDoc(
        doc(db, "shopDetails", "main"),
        {
          ...details,
          updatedAt: serverTimestamp()
        }
      );

      setMessage("Shop details saved successfully!");
    } catch (error) {
      setMessage("Unable to save. Check your Firestore rules.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p>Loading shop details...</p>;
  }

  return (
    <section className="shop-details-section">
      <h2>Shop Details Management</h2>
      <p>Update your store information and opening hours.</p>

      <form onSubmit={handleSave}>
        <h3>Basic Information</h3>

        <label>Shop Name</label>
        <input
          name="shopName"
          value={details.shopName}
          onChange={handleChange}
          required
        />

        <label>Shop Description</label>
        <input
          name="description"
          value={details.description}
          onChange={handleChange}
        />

        <label>Contact Number</label>
        <input
          name="phone"
          type="tel"
          value={details.phone}
          onChange={handleChange}
        />

        <label>Shop Address</label>
        <textarea
          name="address"
          value={details.address}
          onChange={handleChange}
        />

        <label>Google Maps Link</label>
        <input
          name="mapLink"
          type="url"
          placeholder="Paste Google Maps link"
          value={details.mapLink}
          onChange={handleChange}
        />

        <h3>Opening Hours</h3>

        {days.map((day) => (
          <div className="shop-hours-row" key={day}>
            <strong>{day}</strong>

            <label className="closed-option">
              <input
                type="checkbox"
                checked={details.openingHours[day].closed}
                onChange={(e) =>
                  handleHoursChange(day, "closed", e.target.checked)
                }
              />
              Closed
            </label>

            {!details.openingHours[day].closed && (
              <>
                <input
                  type="time"
                  value={details.openingHours[day].open}
                  onChange={(e) =>
                    handleHoursChange(day, "open", e.target.value)
                  }
                  required
                />

                <input
                  type="time"
                  value={details.openingHours[day].close}
                  onChange={(e) =>
                    handleHoursChange(day, "close", e.target.value)
                  }
                  required
                />
              </>
            )}
          </div>
        ))}

        <h3>Payment Information</h3>

        <label>UPI ID</label>
        <input
          name="upiId"
          placeholder="example@upi"
          value={details.upiId}
          onChange={handleChange}
        />

        <label>QR Code Image URL</label>
        <input
          name="qrImageUrl"
          type="url"
          placeholder="Paste QR code image URL"
          value={details.qrImageUrl}
          onChange={handleChange}
        />

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Shop Details"}
        </button>

        {message && <p className="shop-message">{message}</p>}
      </form>
    </section>
  );
}

export default ShopDetails;
