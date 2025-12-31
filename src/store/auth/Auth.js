import { create } from "zustand";
import axios from "axios";

export const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem("token") || null,
  loading: false,
  error: null,

  register: async (formData) => {
    set({ loading: true, error: null });

    try {
      const res = await axios.post("/api/auth/register", formData);

      set({
        user: res.data.user,
        token: res.data.token,
        loading: false,
      });

      localStorage.setItem("token", res.data.token);
      return res.data;
    } catch (err) {
      const message = err.response?.data?.message || "Something went wrong";
      set({ error: message, loading: false });
      throw new Error(message);
    }
  },

  login: async (formData) => {
    set({ loading: true, error: null });

    try {
      const res = await axios.post("/api/auth/login", formData);

      set({
        user: res.data.user,
        token: res.data.token,
        loading: false,
      });

      localStorage.setItem("token", res.data.token);
      return res.data;
    } catch (err) {
      const message = err.response?.data?.message || "Login failed";
      const lockUntil = err.response?.data?.lockUntil || null;

      // Set loading to false
      set({ error: message, loading: false });

      // Throw error object with lockUntil
      throw {
        message,
        lockUntil,
      };
    }
  },

  forgotPassword: async (email) => {
    set({ loading: true, error: null });

    try {
      const res = await axios.post("/api/auth/forgot-password", { email });
      set({ loading: false });
      return res.data;
    } catch (err) {
      const message = err.response?.data?.message || "Something went wrong";

      // Set readable error
      set({ error: message, loading: false });

      // Throw exact backend error (very important)
      throw message;
    }
  },

  resetPassword: async (email, otp, newPassword) => {
    set({ loading: true, error: null });

    try {
      const res = await axios.post("/api/auth/reset-password", {
        email,
        token: otp,
        newPassword,
      });
      set({ loading: false });
      return res.data;
    } catch (err) {
      const message = err.response?.data?.message || "Something went wrong";
      set({ error: message, loading: false });
      throw new Error(message);
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    set({ user: null, token: null });
  },
}));
