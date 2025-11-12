// src/services/HotelService.js
import axios from "axios";
import { getToken, isAuthenticated } from "../utils/authUtils";

const API_HOTEL = "http://localhost:9001/app3/api/v1";

class HotelService {
  getAuthHeaders() {
    const token = getToken();
    if (!token || !isAuthenticated()) {
      throw new Error("User is not authenticated or token is invalid/expired");
    }
    return {
      Authorization: `Bearer ${token}`,
    };
  }

  async fetchHotels() {
    try {
      const res = await axios.get(`${API_HOTEL}/manager`, {
        headers: this.getAuthHeaders(),
      });
      return res.data;
    } catch (err) {
      throw new Error("Failed to fetch hotels", err);
    }
  }

  async addHotel(hotelData) {
    try {
      const payload = {
        ...hotelData,
        amenities: hotelData.amenities.split(",").map((a) => a.trim()),
      };
      await axios.post(`${API_HOTEL}/hotels`, payload, {
        headers: this.getAuthHeaders(),
      });
    } catch (err) {
      throw new Error("Failed to add hotel", err);
    }
  }

  async removeHotel(hotelId) {
    try {
      await axios.delete(`${API_HOTEL}/hotels/${hotelId}`, {
        headers: this.getAuthHeaders(),
      });
    } catch (err) {
      throw new Error("Failed to remove hotel", err);
    }
  }

  async fetchRoomsByHotel(hotelId) {
    try {
      const res = await axios.get(`${API_HOTEL}/hotels/${hotelId}/rooms`, {
        headers: this.getAuthHeaders(),
      });
      return res.data;
    } catch (err) {
      throw new Error("Failed to remove hotel", err);
    }
  }
  // Add a room to a specific hotel
  async addRoom(hotelId, roomData) {
    try {
      const payload = {
        ...roomData,
        features: roomData.features.split(",").map((a) => a.trim()),
      };
      const res = await axios.post(
        `${API_HOTEL}/hotels/${hotelId}/rooms`,
        payload,
        {
          headers: this.getAuthHeaders(),
        }
      );
      return res.data;
    } catch (error) {
      console.log(error);
    }
  }

  async updateRoom(hotelId, roomId, roomData) {
    try {
      const payload = {
        ...roomData,
        features: roomData.features.split(",").map((a) => a.trim()),
      };
      const res = await axios.put(
        `${API_HOTEL}/hotels/${hotelId}/rooms/${roomId}`,
        payload,
        {
          headers: this.getAuthHeaders(),
        }
      );
      return res.data;
    } catch (error) {
      console.log(error);
    }
  }

  // Delete a room from a hotel
  async removeRoom(hotelId, roomId) {
    try {
      await axios.delete(`${API_HOTEL}/hotels/${hotelId}/rooms/${roomId}`, {
        headers: this.getAuthHeaders(),
      });
    } catch (error) {
      console.log(error);
    }
  }
}

export default new HotelService();
