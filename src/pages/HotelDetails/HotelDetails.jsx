import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../../contextApi/AuthContext";
import toast from "react-hot-toast";
import axios from "axios";

const API_BASE = "http://localhost:9001/app3/api/v1";
const IMAGE_BASE = "http://localhost:8084"; // ✅ backend serving images

export default function HotelDetails() {
  const { id } = useParams();
  const { user, isLoggedIn } = useContext(AuthContext);
  const navigate = useNavigate();

  const [hotel, setHotel] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadHotelAndRooms() {
      setLoading(true);
      setError(null);
      try {
        const hotelRes = await axios.get(`${API_BASE}/hotels/${id}`);
        const roomsRes = await axios.get(`${API_BASE}/hotels/${id}/rooms`);

        setHotel(hotelRes.data);
        setRooms(roomsRes.data);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    }
    if (id) loadHotelAndRooms();
  }, [id]);

  const handleBookNowClick = (roomId) => {
    if (isLoggedIn) {
      navigate(`/booking/${id}/${roomId}`);
    } else {
      toast.error("Please login to book a room.");
      navigate("/auth");
    }
  };

  // --- Loading / Error States ---
  if (loading) return <div className="text-center p-20">Loading hotel details…</div>;
  if (error) return <div className="text-center p-20 text-red-500">Error: {error}</div>;
  if (!hotel) return <div className="text-center p-20">Hotel not found.</div>;

  return (
    <div className="container mx-auto my-10 p-4">
      {/* Hotel Card */}
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="md:flex">
          {/* Hotel Image */}
          <div className="md:w-1/3">
            <img
              src={hotel.imageUrl ? `${IMAGE_BASE}${hotel.imageUrl}` : "/default-placeholder.jpg"}
              alt={hotel.name || "Hotel"}
              className="w-full h-64 object-cover"
            />
          </div>

          {/* Hotel Info */}
          <div className="p-8 md:w-2/3">
            <h2 className="text-3xl font-bold text-gray-800">{hotel.name}</h2>
            <p className="text-gray-600 mt-2">{hotel.location}</p>

            {/* Rating */}
            {hotel.rating && (
              <div className="flex items-center mt-4">
                <span className="text-yellow-500 font-bold text-xl">
                  ⭐ {hotel.rating}
                </span>
              </div>
            )}

            {/* Amenities */}
            {hotel.amenities?.length > 0 && (
              <>
                <span className="text-gray-600 font-medium mt-4 block">Amenities</span>
                <ul className="text-gray-700 mt-2 list-disc list-inside">
                  {hotel.amenities.map((amenity, index) => (
                    <li key={index}>{amenity}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Rooms Section */}
      <div className="mt-10">
        <h3 className="text-2xl font-bold mb-6">Available Rooms</h3>
        <div className="space-y-4">
          {rooms?.length > 0 ? (
            rooms.map((room) => (
              <div
                key={room.roomId}
                className="bg-white p-6 rounded-lg shadow-md flex justify-between items-center"
              >
                <div>
                  <h4 className="font-bold text-xl">{room.type} Room</h4>
                  {room.features?.length > 0 && (
                    <p className="text-gray-600">{room.features.join(" • ")}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg text-amber-700">
                    ₹{room.price}/night
                  </p>
                  {room.availability && user?.role === "USER" ? (
                    <button
                      onClick={() => handleBookNowClick(room.roomId)}
                      className="mt-2 px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition"
                    >
                      Book Now
                    </button>
                  ) : (
                    <p className="mt-2 px-6 py-2 bg-gray-300 text-gray-600 rounded-lg cursor-not-allowed">
                      Unavailable
                    </p>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center">
              No rooms available for this hotel.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
