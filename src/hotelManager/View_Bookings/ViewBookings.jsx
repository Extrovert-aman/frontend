import React, { useState, useEffect } from "react";
import "./ViewBookings.css";
import axios from "axios";

const API_BASE = "http://localhost:9001/app2/api/v1"; // Change if your mock server runs elsewhere

const ViewBookings = () => {
  const [bookings, setBookings] = useState([]);

  // Fetch bookings from mock server
  const fetchBooking = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE}/bookings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBookings(res.data);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    fetchBooking();
  }, []);

  // Filter bookings based on search term
  // useEffect(() => {
  //   const result = bookings.filter(booking =>
  //     booking?.userId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //     booking?.hotelId?.toLowerCase().includes(searchTerm.toLowerCase())
  //   );
  //   setFilteredBookings(result);
  // }, [searchTerm, bookings]);

  const handleAction = (bookingId, actionType) => {
    alert(`Action "${actionType}" on Booking ID: ${bookingId}`);
    // In a real application, you'd send an API request here
    // e.g., fetch(`${API_BASE}/bookings/${bookingId}`, { method: 'PUT', body: JSON.stringify({ status: 'Confirmed' }) })
  };

  return (
    <div className="view-bookings-container">
      <div className="bookings-header">
        <h1>View Bookings</h1>
        {/* <div className="search-bar">
          <input
            type="text"
            placeholder="Search by Guest or Hotel..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div> */}
      </div>

      <div className="bookings-table-container">
        <table className="bookings-table">
          <thead>
            <tr>
              <th>Booking Id</th>
              <th>Guest Name</th>
              <th>Hotel</th>
              <th>Room Type</th>
              <th>Check In</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {bookings?.length > 0 ? (
              bookings?.map((booking) => (
                <tr key={booking.bookingId}>
                  <td>{booking.bookingId}</td>
                  <td>{booking.userId}</td>
                  <td>{booking.hotelId}</td>
                  <td>{booking.roomId}</td>
                  <td>{booking.checkInDate}</td>
                  <td>
                    {booking.status === "PENDING" ? (
                      <button
                        className="action-btn confirm-btn"
                        onClick={() => handleAction(booking.id, "Confirm")}
                      >
                        Confirm
                      </button>
                    ) : (
                      <span className="booking-status">{booking.status}</span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="no-bookings-message">
                  No bookings found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ViewBookings;
