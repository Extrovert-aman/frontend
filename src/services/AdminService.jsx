// src/services/AdminService.js
import axios from "axios";
import { getToken, isAuthenticated } from "../utils/authUtils";

const API_PREFIX = "http://localhost:9001/app1/api/v1";
const API_REVIEW = "http://localhost:9001/app5/api/v1";

class AdminService {

  getAuthHeaders() {
    const token = getToken();
    if (!token || !isAuthenticated()) {
      throw new Error("User is not authenticated or token is invalid/expired");
    }
    return {
      Authorization: `Bearer ${token}`,
    };
  }


  async fetchUserByRole(role) {
    try {
      const res = await axios.get(`${API_PREFIX}/users/role/${role}`, {
        headers: this.getAuthHeaders(),
      });
      return res.data;
    } catch (err) {
      throw new Error("Failed to fetch hotel managers");
    }
  }
  async updateStatus(guestId, status) {
    try {
      await axios.patch(`${API_PREFIX}/users/${guestId}/${status}`, null, {
        headers: this.getAuthHeaders(),
      });
      return { guestId, status };
    } catch (err) {
      throw new Error("Failed to update manager status");
    }
  }

  async fetchManagerDetails(guestId) {
    try {
      const res = await axios.get(`${API_PREFIX}/users/${guestId}`, {
        headers: this.getAuthHeaders(),
      });
      return res.data;
    } catch (err) {
      throw new Error("Failed to fetch manager details");
    }
  }



  async fetchReviews() {
    try {
      const res = await axios.get(`${API_REVIEW}/reviews`, {
        headers: this.getAuthHeaders(),
      });
      return res.data;
    } catch (err) {
      throw new Error("Failed to fetch reviews");
    }
  }

  /**
   * Delete a review by ID
   */
  async deleteReview(reviewId) {
    try {
      await axios.delete(`${API_REVIEW}/reviews/${reviewId}`, {
        headers: this.getAuthHeaders(),
      });
      return true;
    } catch (err) {
      throw new Error("Failed to delete review");
    }
  }
}

export default new AdminService();
