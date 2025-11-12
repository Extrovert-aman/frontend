import React, { useEffect, useState } from "react";
import HotelService from "../../services/HotelService";
import { Link } from "react-router-dom";

const ManageHotel = () => {
  const [hotels, setHotels] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newHotel, setNewHotel] = useState({
    name: "",
    location: "",
    amenities: "",
    rating: "",
  });

  useEffect(() => {
    loadHotels();
  }, []);

  const loadHotels = async () => {
    try {
      const data = await HotelService.fetchHotels();
      setHotels(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error.message);
    }
  };

  const handleRemoveHotel = async (hotelId) => {
    try {
      await HotelService.removeHotel(hotelId);
      loadHotels();
    } catch (error) {
      console.error(error.message);
    }
  };

  // const handleAddHotel = async () => {
  //   try {
  //     await HotelService.addHotel(newHotel);
  //     setShowModal(false);
  //     setNewHotel({
  //       name: "",
  //       location: "",
  //       amenities: "",
  //       rating: "",
  //       managerName: "",
  //     });
  //     loadHotels();
  //   } catch (error) {
  //     console.error(error.message);
  //   }
  // };

  const handleAddHotel = async () => {
    try {
      const formData = new FormData();
      formData.append(
        "hotel",
        new Blob(
          [
            JSON.stringify({
              name: newHotel.name,
              location: newHotel.location,
              amenities: newHotel.amenities.split(","),
              rating: newHotel.rating,
            }),
          ],
          { type: "application/json" }
        )
      );

      if (newHotel.imageFile) {
        formData.append("imageFile", newHotel.imageFile);
      }

      formData.append("managerId", 123); // replace with actual managerId

      await fetch("http://localhost:9001/app3/api/v1/hotels/create", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: formData,
      });

      setShowModal(false);
      setNewHotel({
        name: "",
        location: "",
        amenities: "",
        rating: "",
        imageFile: null,
      });
      loadHotels();
    } catch (error) {
      console.error(error.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Manage Hotels</h2>
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700 transition"
          onClick={() => setShowModal(true)}
        >
          + Add Hotel
        </button>
      </div>
      {/* Hotel List */}
      <ul className="space-y-4">
        {Array.isArray(hotels) && hotels.length > 0 ? (
          hotels.map((hotel) => (
            <li
              key={hotel.hotelId || hotel.name}
              className="bg-white shadow-md rounded-lg p-4 border border-gray-200 flex items-start"
            >
              {/* Hotel Image */}
              <div className="w-32 h-24 flex-shrink-0 mr-4">
                <img
                  src={`http://localhost:8084${hotel.imageUrl}`} // ✅ prepend backend URL
                  alt={hotel.name}
                  className="w-full h-full object-cover rounded-md"
                />
              </div>

              {/* Hotel Info + Remove Button */}
              <div className="flex-1 flex justify-between items-start">
                <div>
                  <Link to={`/HOTELMANAGER/${hotel.hotelId}/manage-room`}>
                    <p className="text-lg font-semibold text-gray-900 hover:text-blue-600">
                      {hotel.name}
                    </p>
                  </Link>
                  <p className="text-sm text-gray-600">{hotel.location}</p>

                  {/* Amenities */}
                  {Array.isArray(hotel.amenities) &&
                    hotel.amenities.length > 0 && (
                      <div className="mt-2">
                        <p className="text-sm font-medium text-gray-700">
                          Amenities:
                        </p>
                        <ul className="list-disc list-inside text-sm text-gray-600">
                          {hotel.amenities.map((amenity, index) => (
                            <li key={index}>{amenity}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {/* Rating */}
                  <div className="mt-2 text-sm text-gray-700">
                    <span className="font-medium">Rating:</span> {hotel.rating}
                  </div>
                </div>

                {/* Remove Button */}
                <button
                  className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600 transition"
                  onClick={() => handleRemoveHotel(hotel.hotelId)}
                >
                  Remove
                </button>
              </div>
            </li>
          ))
        ) : (
          <p className="text-gray-500">No hotels available.</p>
        )}
      </ul>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
            <h3 className="text-xl font-bold mb-4">Add New Hotel</h3>

            {/* Inputs */}
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Hotel Name"
                value={newHotel.name}
                onChange={(e) =>
                  setNewHotel({ ...newHotel, name: e.target.value })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring focus:ring-blue-300"
              />
              <input
                type="text"
                placeholder="Location"
                value={newHotel.location}
                onChange={(e) =>
                  setNewHotel({ ...newHotel, location: e.target.value })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring focus:ring-blue-300"
              />
              <input
                type="text"
                placeholder="Amenities (comma separated)"
                value={newHotel.amenities}
                onChange={(e) =>
                  setNewHotel({ ...newHotel, amenities: e.target.value })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring focus:ring-blue-300"
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setNewHotel({ ...newHotel, imageFile: e.target.files[0] })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              />

              <input
                type="number"
                placeholder="Rating"
                value={newHotel.rating}
                onChange={(e) =>
                  setNewHotel({ ...newHotel, rating: e.target.value })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring focus:ring-blue-300"
              />
            </div>

            {/* Buttons */}
            <div className="flex justify-end space-x-3 mt-6">
              <button
                className="bg-gray-300 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-400 transition"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button
                className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700 transition"
                onClick={handleAddHotel}
              >
                Add Hotel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageHotel;
