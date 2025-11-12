// src/utils/authUtils.js
import { jwtDecode } from "jwt-decode";

/**
 * Get raw JWT token from localStorage
 */
export const getToken = () => {
  return localStorage.getItem("token");
};

/**
 * Get decoded payload from JWT
 */
export const getDecodedToken = () => {
  const token = getToken();
  if (!token) return null;
  try {
    return jwtDecode(token);
  } catch (error) {
    console.error("Invalid token:", error);
    return null;
  }
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
  const decoded = getDecodedToken();
  if (!decoded) return false;

  // Check expiry
  const currentTime = Date.now() / 1000; // in seconds
  return decoded.exp && decoded.exp > currentTime;
};
