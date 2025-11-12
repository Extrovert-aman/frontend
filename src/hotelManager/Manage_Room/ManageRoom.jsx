import React, { useState, useEffect } from "react";
import "./ManageRoom.css";
import { useParams } from "react-router-dom";
import HotelService from "../../services/HotelService";

const ManageRooms = () => {
  const { hotelId } = useParams();
  const [rooms, setRooms] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState(null);

  const [roomData, setRoomData] = useState({
    type: "",
    price: "",
    features: "",
    availability: true, // default value
  });

  // Fetch rooms
  const fetchRooms = async () => {
    try {
      const response = await HotelService.fetchRoomsByHotel(hotelId);
      setRooms(response);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [hotelId]);

  // Handle Add or Update
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await HotelService.updateRoom(hotelId, editingRoomId, roomData);
      } else {
        await HotelService.addRoom(hotelId, roomData);
      }
      fetchRooms();
      setRoomData({ type: "", price: "", features: "" });
      setIsModalOpen(false);
      setIsEditing(false);
      setEditingRoomId(null);
    } catch (error) {
      console.error(error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setRoomData((prev) => ({
      ...prev,
      [name]: name === "availability" ? value === "true" : value,
    }));
  };

  const handleEditRoom = (room) => {
    setRoomData({
      type: room.type,
      price: room.price,
      features: Array.isArray(room.features)
        ? room.features.join(", ")
        : room.features,
      availability: room.availability, // ✅ include availability
    });
    setEditingRoomId(room.roomId);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDeleteRoom = async (roomId) => {
    await HotelService.removeRoom(hotelId, roomId);
    fetchRooms();
  };

  return (
    <div className="manage-rooms-container">
      <div className="manage-rooms-header">
        <h1>Manage Rooms</h1>
        <button
          className="add-room-btn"
          onClick={() => {
            setIsEditing(false);
            setRoomData({ type: "", price: "", features: "" });
            setIsModalOpen(true);
          }}
        >
          Add Room
        </button>
      </div>

      <div className="rooms-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {rooms?.length > 0 ? (
          rooms.map((room) => (
            <div
              key={room.roomId}
              className="bg-white shadow-md rounded-lg p-5 border border-gray-200 flex flex-col justify-between"
            >
              <div>
                <h3 className="text-xl font-semibold text-gray-900">
                  {room.type}
                </h3>
                <p className="text-gray-600 mt-1">
                  ₹ {room.price.toLocaleString()} / night
                </p>
                <p
                  className={`text-sm mt-1 ${
                    room.availability ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {room.availability ? "Available" : "Not Available"}
                </p>

                {Array.isArray(room.features) && room.features.length > 0 && (
                  <ul className="mt-3 space-y-1 text-sm text-gray-700 list-disc list-inside">
                    {room.features.map((feature, index) => (
                      <li key={index}>{feature}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex justify-between mt-4">
                <button
                  className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                  onClick={() => handleEditRoom(room)}
                >
                  Edit
                </button>
                <button
                  className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 transition"
                  onClick={() => handleDeleteRoom(room.roomId)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No rooms available for this hotel.</p>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>{isEditing ? "Edit Room" : "Add New Room"}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="roomType">Room Type:</label>
                <input
                  id="roomType"
                  type="text"
                  name="type"
                  value={roomData.type}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="price">Price / Night (₹):</label>
                <input
                  id="price"
                  type="number"
                  name="price"
                  value={roomData.price}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="features">Features (comma separated):</label>
                <input
                  id="features"
                  type="text"
                  name="features"
                  value={roomData.features}
                  onChange={handleChange}
                  required
                />
              </div>
              {isEditing && (
                <div className="form-group">
                  <label htmlFor="availability">Availability:</label>
                  <select
                    id="availability"
                    name="availability"
                    value={roomData.availability}
                    onChange={handleChange}
                    required
                  >
                    <option value={true}>Available</option>
                    <option value={false}>Not Available</option>
                  </select>
                </div>
              )}

              <div className="modal-buttons">
                <button type="submit" className="modal-add-btn">
                  {isEditing ? "Update Room" : "Add Room"}
                </button>
                <button
                  type="button"
                  className="modal-cancel-btn"
                  onClick={() => {
                    setIsModalOpen(false);
                    setIsEditing(false);
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageRooms;
