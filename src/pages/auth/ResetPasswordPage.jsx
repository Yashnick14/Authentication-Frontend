import React, { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { useAuthStore } from "../../store/auth/Auth.js";

const ResetPassword = () => {
  const { token } = useParams(); // OTP from URL
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email"); // get email from query

  const navigate = useNavigate();
  const { resetPassword, loading, error } = useAuthStore();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      return toast.error("Passwords do not match!");
    }

    try {
      // Call store with email, token, and newPassword
      const res = await resetPassword(email, token, password);

      if (res) {
        toast.success("Password reset successfully!");
        navigate("/login");
      } else if (error) {
        toast.error(error);
      }
    } catch (err) {
      toast.error(err.message || "Something went wrong");
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen flex flex-col items-center justify-center py-6 px-4">
      <div className="max-w-[480px] w-full">
        <div className="p-6 sm:p-8 rounded-2xl bg-white border border-gray-200 shadow-sm">
          <h1 className="text-slate-900 text-center text-3xl font-semibold">
            Reset Password
          </h1>
          <p className="text-slate-500 text-center mt-2">
            Enter your new password below to reset your account password.
          </p>
          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <div>
              <label className="text-slate-900 text-sm font-medium mb-2 block">
                New Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full text-slate-900 text-sm border border-slate-300 px-4 py-3 rounded-md outline-blue-600"
                placeholder="Enter new password"
              />
            </div>

            <div>
              <label className="text-slate-900 text-sm font-medium mb-2 block">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full text-slate-900 text-sm border border-slate-300 px-4 py-3 rounded-md outline-blue-600"
                placeholder="Confirm new password"
              />
            </div>

            <div className="mt-6">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2 px-4 text-[15px] font-medium tracking-wide rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </div>

            <p className="text-slate-900 text-sm text-center mt-6">
              Remembered your password?{" "}
              <span
                onClick={() => navigate("/login")}
                className="text-blue-600 hover:underline ml-1 cursor-pointer font-semibold"
              >
                Login
              </span>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
