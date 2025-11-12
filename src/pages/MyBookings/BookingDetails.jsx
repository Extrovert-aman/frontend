import React, { useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../../contextApi/AuthContext";

const API_BASE = "http://localhost:9001";

export default function BookingDetails() {
  const { id } = useParams(); // ✅ bookingId from URL
  const { user } = useContext(AuthContext);
  console.log("Details", user.id);
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [payment, setPayment] = useState(null);
  const [review, setReview] = useState(null); // ✅ store single review
  const [addingReview, setAddingReview] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, comment: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const bookingRes = await axios.get(
          `${API_BASE}/app2/api/v1/bookings/${id}`,
          { headers }
        );
        setBooking(bookingRes.data);

        if (bookingRes.data.paymentId) {
          const paymentRes = await axios.get(
            `${API_BASE}/app2/api/v1/payment/${bookingRes.data.paymentId}`,
            { headers }
          );
          setPayment(paymentRes.data);
        }

        // ✅ fetch review for this booking (assuming endpoint exists)
        try {
          const reviewRes = await axios.get(
            `${API_BASE}/app5/api/v1/reviews/booking/${id}`,
            { headers }
          );
          setReview(reviewRes.data || null);
        } catch {
          setReview(null);
        }
      } catch (err) {
        setError(err.message || "Failed to load booking details");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const handleAddReview = async () => {
    if (!newReview.comment) {
      alert("Please write a comment.");
      return;
    }
    try {
      const payload = {
        bookingId: parseInt(id),
        userId: parseInt(user?.id),
        hotelId: booking.hotelId,
        rating: newReview.rating,
        comment: newReview.comment,
        timestamp: new Date().toISOString(),
      };
      console.log(payload,"Details")
      const res = await axios.post(`${API_BASE}/app5/api/v1/reviews`, payload, {
        headers,
      });
      setReview(res.data);
      setAddingReview(false);
      setNewReview({ rating: 5, comment: "" });
    } catch (err) {
      alert(
        "Error adding review: " + (err.response?.data?.message || err.message)
      );
    }
  };

  if (loading) return <div className="p-6">Loading…</div>;
  if (error) return <div className="p-6 text-red-600">Error: {error}</div>;
  if (!booking) return <div className="p-6">No booking found.</div>;

  return (
    <div className="w-full pb-6">
      <div className="bg-white shadow rounded-md p-6">
        <h2 className="text-2xl font-semibold mb-4">Booking Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-gray-600">Booking ID</p>
            <p className="font-medium">{booking.bookingId}</p>
          </div>
          <div>
            <p className="text-gray-600">Room ID</p>
            <p className="font-medium">{booking.roomId || "—"}</p>
          </div>
          <div>
            <p className="text-gray-600">Check-in</p>
            <p className="font-medium">
              {booking.checkInDate?.toLocaleString()?.split("T")[0]}
            </p>
          </div>
          <div>
            <p className="text-gray-600">Check-out</p>
            <p className="font-medium">
              {booking.checkOutDate?.toLocaleString()?.split("T")[0]}
            </p>
          </div>
          <div>
            <p className="text-gray-600">Status</p>
            <span className="inline-block bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
              {booking.status}
            </span>
          </div>
          <div>
            <p className="text-gray-600">Amount</p>
            <p className="font-medium">
              {payment?.amount
                ? `₹${Number(payment.amount).toLocaleString()}`
                : "—"}
            </p>
          </div>
        </div>

        {/* ✅ Review Section */}
        <div className="mt-8 border-t pt-6">
          <h3 className="text-lg font-semibold mb-4">Your Review</h3>
          {review ? (
            <div className="bg-gray-50 border rounded-md p-4">
              <p className="text-gray-700 mb-2">
                <span className="font-semibold">Rating:</span> ⭐{" "}
                {review.rating}
              </p>
              <p className="text-gray-700 mb-2">
                <span className="font-semibold">Comment:</span> {review.comment}
              </p>
              <p className="text-sm text-gray-500">
                {new Date(review.timestamp).toLocaleString()}
              </p>
            </div>
          ) : addingReview ? (
            <div className="border rounded-md p-4 bg-gray-50">
              <div className="flex gap-3 mb-3">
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
                  {[5, 4, 3, 2, 1].map((val) => (
                    <option key={val} value={val}>
                      {val} ★
                    </option>
                  ))}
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
                  onClick={handleAddReview}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-semibold"
                >
                  Save
                </button>
                <button
                  onClick={() => setAddingReview(false)}
                  className="border border-gray-300 bg-white hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setAddingReview(true)}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-semibold"
            >
              + Add Review
            </button>
          )}
        </div>

        <div className="mt-6">
          <button
            onClick={() => navigate(-1)}
            className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300"
          >
            Back to My Bookings
          </button>
        </div>
      </div>
    </div>
  );
}
