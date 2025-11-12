import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../contextApi/AuthContext";
import axios from "axios";

const API_BASE = "http://localhost:9001";

export default function Reviews() {
  const { user } = useContext(AuthContext);
  const userId = user?.id;

  const [reviews, setReviews] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [hotelMap, setHotelMap] = useState({});
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [formState, setFormState] = useState({});
  const [newReview, setNewReview] = useState({
    hotelId: "",
    rating: 5,
    comment: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // fetch user's reviews + hotels
  let cancelled = false;
  const token = localStorage.getItem("token"); // Adjust if stored differently
  const headers = {
    Authorization: `Bearer ${token}`,
  };

  async function loadData() {
    setLoading(true);
    setError(null);

    try {
      // Fetch reviews
      let reviewsData = [];
      try {
        const reviewsRes = await axios.get(
          `${API_BASE}/app5/api/v1/reviews/user/${userId}`,
          { headers }
        );
        reviewsData = Array.isArray(reviewsRes.data) ? reviewsRes.data : [];
      } catch (err) {
        throw new Error(
          `Failed to fetch reviews: ${err.response?.status || err.message}`
        );
      }

      // Fetch hotels
      let hotelsData = [];
      try {
        const hotelsRes = await axios.get(`${API_BASE}/app3/api/v1/hotels`, {
          headers,
        });
        hotelsData = Array.isArray(hotelsRes.data) ? hotelsRes.data : [];
      } catch (err) {
        console.warn("Failed to fetch hotels:", err);
        hotelsData = [];
      }

      // Build hotel map
      const map = {};
      hotelsData.forEach((h) => {
        if (h?.hotelId) map[String(h.hotelId)] = h.name;
      });

      if (!cancelled) {
        setReviews(reviewsData);
        setHotels(hotelsData);
        setHotelMap(map);
      }
    } catch (err) {
      if (!cancelled) setError(err.message || "Error loading data");
    } finally {
      if (!cancelled) setLoading(false);
    }
  }

  useEffect(() => {
    if (!userId) return;
    loadData();
  }, [userId]);

  // Edit Review
  const handleEdit = (review) => {
    setEditing(review.reviewId);
    setFormState((s) => ({
      ...s,
      [review.reviewId]: {
        rating: review.rating,
        comment: review.comment || "",
      },
    }));
  };
  const handleCancel = () => setEditing(null);


  // Save Review
  const handleSave = async (reviewId) => {
    const update = formState[reviewId];
    if (!update?.comment || !update?.rating) return;

    try {
      const res = await axios.patch(
        `${API_BASE}/app5/api/v1/reviews/${reviewId}`,
        update,
        { headers }
      );
      const updatedReview = res.data;

      setReviews((prev) =>
        prev.map((r) => (r.reviewId === reviewId ? updatedReview : r))
      );
      setEditing(null);
    } catch (err) {
      alert(
        "Error updating review: " + (err.response?.data?.message || err.message)
      );
    }
  };

  // Delete Review
  const handleDelete = async (reviewId) => {
    if (!window.confirm("Delete this review?")) return;

    try {
      await axios.delete(`${API_BASE}/app5/api/v1/reviews/${reviewId}`, {
        headers,
      });
      loadData();
    } catch (err) {
      alert(
        "Error deleting review: " + (err.response?.data?.message || err.message)
      );
    }
  };

  // Add New Review
  const handleAdd = async () => {
    if (!newReview.hotelId || !newReview.comment) {
      alert("Please select a hotel and write a comment.");
      return;
    }

    const payload = {
      ...newReview,
      id: userId,
      timestamp: new Date().toISOString(),
    };

    try {
      const res = await axios.post(`${API_BASE}/app5/api/v1/reviews`, payload, {
        headers,
      });
      const created = res.data;

      setReviews((prev) => [created, ...prev]);
      setNewReview({ hotelId: "", rating: 5, comment: "" });
      setAdding(false);
    } catch (err) {
      alert(
        "Error adding review: " + (err.response?.data?.message || err.message)
      );
    }
  };

  // UI
  if (loading)
    return (
      <div className="p-6 text-center text-gray-600">Loading your reviews…</div>
    );
  if (error)
    return <div className="p-6 text-center text-red-600">Error: {error}</div>;

  return (
    <div className="w-full pb-6">
      <div className="bg-white shadow rounded-md p-6">
        <h2 className="text-xl font-semibold mb-4">Your Reviews</h2>

        {/* Add New Review */}
        <div className="mb-6">
          {adding &&
            <div className="border rounded-md p-4 bg-gray-50">
              <div className="flex gap-3 mb-3">
                <select
                  value={newReview.hotelId}
                  onChange={(e) =>
                    setNewReview({ ...newReview, hotelId: e.target.value })
                  }
                  className="border rounded-md px-3 py-2 text-sm"
                >
                  <option value="">Select hotel</option>
                  {hotels.map((h) => (
                    <option key={h.hotelId} value={h.hotelId}>
                      {h.name}
                    </option>
                  ))}
                </select>
                <select
                  value={newReview.rating}
                  onChange={(e) =>
                    setNewReview({
                      ...newReview,
                      rating: Number(e.target.value),
                    })
                  }
                  className="border rounded-md px-2 py-2 text-sm"
                >
                  <option value={5}>5 ★</option>
                  <option value={4}>4 ★</option>
                  <option value={3}>3 ★</option>
                  <option value={2}>2 ★</option>
                  <option value={1}>1 ★</option>
                </select>
              </div>
              <textarea
                className="w-full border rounded-md px-3 py-2 text-sm mb-3"
                placeholder="Write your review..."
                value={newReview.comment}
                onChange={(e) =>
                  setNewReview({ ...newReview, comment: e.target.value })
                }
              />
              <div className="flex gap-2">
                <button
                  onClick={handleAdd}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-semibold"
                >
                  Save
                </button>
                <button
                  onClick={() => setAdding(false)}
                  className="border border-gray-300 bg-white hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>}
        </div>

        {/* Reviews Table */}
        {reviews.length === 0 ? (
          <div className="text-center text-gray-500">
            You haven’t written any reviews yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] table-auto">
              <thead>
                <tr className="bg-gray-50">
                  <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">
                    Hotel
                  </th>
                  <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">
                    Rating
                  </th>
                  <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">
                    Comment
                  </th>
                  <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">
                    Timestamp
                  </th>
                  <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((r) => {
                  const isEditing = editing === r.reviewId;
                  const fs = formState[r.reviewId] || {
                    rating: r.rating,
                    comment: r.comment || "",
                  };

                  return (
                    <tr key={r.reviewId} className="border-t last:border-b">
                      <td className="py-3 px-4">
                        {hotelMap[r.hotelId] || r.hotelId}
                      </td>
                      <td className="py-3 px-4">
                        {isEditing ? (
                          <select
                            value={fs.rating}
                            onChange={(e) =>
                              setFormState((s) => ({
                                ...s,
                                [r.reviewId]: {
                                  ...(s[r.reviewId] || {}),
                                  rating: Number(e.target.value),
                                },
                              }))
                            }
                            className="border rounded-md px-2 py-1 text-sm"
                          >
                            {[5, 4, 3, 2, 1].map((val) => (
                              <option key={val} value={val}>
                                {val} ★
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-yellow-500 font-semibold">
                            ⭐ {r.rating}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {isEditing ? (
                          <textarea
                            value={fs.comment}
                            onChange={(e) =>
                              setFormState((s) => ({
                                ...s,
                                [r.reviewId]: {
                                  ...(s[r.reviewId] || {}),
                                  comment: e.target.value,
                                },
                              }))
                            }
                            className="w-full min-h-[80px] border rounded-md px-3 py-2 text-sm resize-y"
                          />
                        ) : (
                          <div className="text-gray-700">{r.comment}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-500">
                        {r.timestamp
                          ? new Date(r.timestamp).toLocaleString()
                          : "—"}
                      </td>
                      <td className="py-3 px-4 flex gap-2">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => handleSave(r.reviewId)}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-md text-sm font-semibold"
                            >
                              Save
                            </button>
                            <button
                              onClick={handleCancel}
                              className="border border-gray-300 bg-white hover:bg-gray-50 px-3 py-1 rounded-md text-sm font-semibold"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleEdit(r)}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-md text-sm font-semibold"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(r.reviewId)}
                              className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-md text-sm font-semibold"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
