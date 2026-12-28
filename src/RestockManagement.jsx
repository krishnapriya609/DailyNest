
import { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from "firebase/firestore";

import { db } from "./firebase";
import "./RestockManagement.css";

function RestockManagement() {
  const [items, setItems] = useState([]);
  const [productName, setProductName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "restock"),
      (snapshot) => {
        const restockItems = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data()
        }));

        setItems(restockItems);
      },
      () => {
        setError("Unable to load restock list.");
      }
    );

    return () => unsubscribe();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");

    if (!productName.trim() || Number(quantity) <= 0) {
      setError("Enter a product name and valid quantity.");
      return;
    }

    setLoading(true);

    try {
      await addDoc(collection(db, "restock"), {
        productName: productName.trim(),
        quantity: Number(quantity),
        purchased: false,
        createdAt: serverTimestamp()
      });

      setProductName("");
      setQuantity("");
    } catch (err) {
      setError("Unable to add item. Check your Firestore rules.");
    } finally {
      setLoading(false);
    }
  };

  const handlePurchased = async (id) => {
    try {
      await updateDoc(doc(db, "restock", id), {
        purchased: true
      });
    } catch (err) {
      setError("Unable to update item.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this item from the restock list?")) {
      return;
    }

    try {
      await deleteDoc(doc(db, "restock", id));
    } catch (err) {
      setError("Unable to delete item.");
    }
  };

  return (
    <section className="restock-section">
      <h2>Restock Management</h2>
      <p className="restock-subtitle">
        Keep track of products that need to be purchased.
      </p>

      <form className="restock-form" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder="Product name"
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Required quantity"
          min="1"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add to Restock List"}
        </button>
      </form>

      {error && <p className="restock-error">{error}</p>}

      <div className="restock-list">
        {items.length === 0 ? (
          <p className="empty-restock">
            No products in your restock list.
          </p>
        ) : (
          items.map((item) => (
            <div className="restock-item" key={item.id}>
              <div>
                <h3>{item.productName}</h3>
                <p>Required quantity: {item.quantity}</p>
                <span className={item.purchased ? "purchased" : "pending"}>
                  {item.purchased ? "Purchased" : "Pending"}
                </span>
              </div>

              <div className="restock-actions">
                {!item.purchased && (
                  <button
                    className="purchased-btn"
                    onClick={() => handlePurchased(item.id)}
                  >
                    Mark Purchased
                  </button>
                )}

                <button
                  className="delete-restock-btn"
                  onClick={() => handleDelete(item.id)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default RestockManagement;
