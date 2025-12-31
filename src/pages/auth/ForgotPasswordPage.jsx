import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { useAuthStore } from "../../store/auth/Auth.js";
import { MdEmail } from "react-icons/md";

const ForgotPassword = () => {
  const { forgotPassword, loading } = useAuthStore();
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await forgotPassword(email);
      if (res) {
        toast.success("OTP sent to your email!");
        // Navigate to Verify OTP page and pass the email in state
        navigate("/verify-otp", { state: { email } });
      }
    } catch (error) {
      toast.error(error || "Failed to send OTP");
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen flex flex-col items-center justify-center py-6 px-4">
      <div className="max-w-[480px] w-full">
        <div className="p-6 sm:p-8 rounded-2xl bg-white border border-gray-200 shadow-sm">
          <h1 className="text-slate-900 text-center text-3xl font-semibold">
            Forgot Password
          </h1>
          <p className="text-slate-500 text-center mt-2">
            Enter your email to receive an OTP to reset your password.
          </p>
          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <div>
              <label className="text-slate-900 text-sm font-medium mb-2 block">
                Email
              </label>
              <div className="relative flex items-center">
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="Enter your email"
                  className="w-full text-slate-900 text-sm border border-slate-300 px-4 py-3 pr-8 rounded-md outline-blue-600"
                />
                <MdEmail className="w-5 h-5 text-slate-400 absolute right-4" />
              </div>
            </div>

            <div className="mt-6">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2 px-4 text-[15px] font-medium tracking-wide rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none cursor-pointer"
              >
                {loading ? "Sending OTP..." : "Send OTP"}
              </button>
            </div>

            <p className="text-slate-900 text-sm text-center mt-6">
              Remember your password?{" "}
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

export default ForgotPassword;
