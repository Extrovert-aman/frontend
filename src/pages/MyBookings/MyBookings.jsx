import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../contextApi/AuthContext";
import axios from "axios";
import BookingDetails from "./BookingDetails"; // ✅ import your details component
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:9001/app2";

export default function MyBookings() {
  const { user } = useContext(AuthContext);
  const userId = user?.id;
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [paymentsMap, setPaymentsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState({});
  const [selectedBooking, setSelectedBooking] = useState(null); // ✅ new state

  const token = localStorage.getItem("token");
  const headers = {
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    if (!userId) {
      setBookings([]);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const bookingsRes = await axios.get(
          `${API_BASE}/api/v1/bookings/user/${user.id}`,
          { headers }
        );
        const paymentsRes = await axios.get(`${API_BASE}/api/v1/payment`, {
          headers,
        });

        if (cancelled) return;

        setBookings(bookingsRes.data);
        setPaymentsMap(paymentsRes.data);
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to load bookings");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const fmt = (iso) => {
    try {
      if (!iso) return "—";
      return new Date(iso).toLocaleDateString();
    } catch {
      return iso;
    }
  };

  const handleCancel = async (bookingId) => {
    if (!confirm("Cancel this booking?")) return;
    setCancelling((s) => ({ ...s, [bookingId]: true }));

    try {
      await axios.patch(
        `${API_BASE}/api/v1/bookings/${bookingId}`,
        { status: "CANCELLED" },
        { headers }
      );

      setBookings((prev) =>
        prev.map((b) =>
          b.bookingId === bookingId ? { ...b, status: "CANCELLED" } : b
        )
      );
    } catch (err) {
      alert("Failed to cancel booking. Try again.");
      console.error(err);
    } finally {
      setCancelling((s) => ({ ...s, [bookingId]: false }));
    }
  };

  const statusClasses = {
    "checked-in": "bg-teal-600",
    pending: "bg-amber-500",
    confirmed: "bg-green-600",
    cancelled: "bg-red-500",
    completed: "bg-teal-600",
    unknown: "bg-gray-500",
  };

  if (loading) {
    return (
      <div className="w-full pb-6">
        <div className="bg-white shadow rounded-md p-6 text-center text-gray-600">
          Loading your bookings…
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full pb-6">
        <div className="bg-white shadow rounded-md p-6 text-center text-red-600">
          Error: {error}
        </div>
      </div>
    );
  }

  if (!bookings || bookings.length === 0) {
    return (
      <div className="w-full pb-6">
        <div className="bg-white shadow rounded-md p-6">
          <h2 className="text-xl font-semibold mb-2">My Bookings</h2>
          <div className="mt-4 text-center text-gray-500">
            You have no bookings yet.
          </div>
        </div>
      </div>
    );
  }

  // ✅ Conditional rendering: show details OR table
  return (
    <>
      {selectedBooking ? (
        <BookingDetails
          bookingId={selectedBooking}
          onBack={() => setSelectedBooking(null)}
        />
      ) : (
        <div className="w-full pb-6">
          <div className="bg-white shadow rounded-md p-4">
            <h2 className="text-xl font-semibold mb-4">My Bookings</h2>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left py-3 px-4 text-sm text-gray-700 border-b">
                      Booking ID
                    </th>
                    <th className="text-left py-3 px-4 text-sm text-gray-700 border-b">
                      Room Type
                    </th>
                    <th className="text-left py-3 px-4 text-sm text-gray-700 border-b">
                      Check-in
                    </th>
                    <th className="text-left py-3 px-4 text-sm text-gray-700 border-b">
                      Check-out
                    </th>
                    <th className="text-left py-3 px-4 text-sm text-gray-700 border-b">
                      Status
                    </th>
                    <th className="text-left py-3 px-4 text-sm text-gray-700 border-b">
                      Amount
                    </th>
                    <th className="text-left py-3 px-4 text-sm text-gray-700 border-b">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {bookings.map((b) => {
                    const amount = paymentsMap[b.paymentId - 1]?.amount;
                    return (
                      <tr key={b.bookingId} className="border-b">
                        <td className="py-3 px-4 font-medium">{b.bookingId}</td>
                        <td className="py-3 px-4">{b.roomId || "—"}</td>
                        <td className="py-3 px-4">{fmt(b.checkInDate)}</td>
                        <td className="py-3 px-4">{fmt(b.checkOutDate)}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-white text-xs font-semibold px-3 py-1 rounded-full ${
                              statusClasses[b.status?.toLowerCase()] ||
                              statusClasses.unknown
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {typeof amount === "number"
                            ? `₹${Number(amount).toLocaleString()}`
                            : amount
                            ? `₹${amount}`
                            : "—"}
                        </td>
                        <td className="py-3 px-4 flex gap-2">
                          <button
  className="bg-blue-600 text-white px-3 py-1 rounded-md text-sm font-semibold hover:bg-blue-700"
  onClick={() => navigate(`/user/bookings/${b.bookingId}`)} // ✅ lowercase matches route
>
  View
</button>

                          {b.status !== "CANCELLED" &&
                            b.status !== "COMPLETED" && (
                              <button
                                className="border border-gray-300 bg-white text-gray-800 px-3 py-1 rounded-md text-sm font-semibold hover:bg-gray-100"
                                onClick={() => handleCancel(b.bookingId)}
                                disabled={!!cancelling[b.bookingId]}
                              >
                                {cancelling[b.bookingId]
                                  ? "Cancelling..."
                                  : "Cancel"}
                              </button>
                            )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
