import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";
import CryptoJS from "crypto-js"; // AES encryption import

const SECRET_KEY = import.meta.env.VITE_SECRET_KEY;

const VerifyOtpPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Email from previous page
  const email = location.state?.email || "";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  // Lock timer
  const [lockTime, setLockTime] = useState(0);

  // Visual-only OTP expiry countdown (3 minutes)
  const [otpExpireTime, setOtpExpireTime] = useState(180);

  // Lock countdown
  useEffect(() => {
    if (lockTime <= 0) return;

    const timer = setInterval(() => {
      setLockTime((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [lockTime]);

  // OTP countdown (visual only)
  useEffect(() => {
    if (otpExpireTime <= 0) return;

    const timer = setInterval(() => {
      setOtpExpireTime((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          toast.error(
            "OTP has expired. You can still try, but it may not work."
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [otpExpireTime]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (lockTime > 0) {
      toast.error(`Too many attempts. Try again in ${formatTime(lockTime)}`);
      return;
    }

    setLoading(true);

    try {
      // Encrypt OTP before sending
      const encryptedOtp = CryptoJS.AES.encrypt(otp, SECRET_KEY).toString();

      const res = await axios.post("/api/auth/verify-otp", {
        email,
        otp: encryptedOtp,
      });

      toast.success(res.data.message);

      // Redirect to reset password page
      navigate(`/reset-password/${otp}?email=${encodeURIComponent(email)}`);
    } catch (err) {
      const status = err.response?.status;
      const message = err.response?.data?.message || "OTP verification failed";

      // Too many attempts block
      if (status === 429) {
        toast.error("Too many attempts. Locked for 5 minutes.");
        setLockTime(300);
      }
      // Separate error messages
      else if (message === "Invalid OTP") {
        toast.error("The OTP you entered is wrong. Please try again.");
      } else if (message === "Expired OTP") {
        toast.error("Your OTP has expired. Please request a new one.");
      } else {
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen flex flex-col items-center justify-center py-6 px-4">
      <div className="max-w-[480px] w-full">
        <div className="p-6 sm:p-8 rounded-2xl bg-white border border-gray-200 shadow-sm">
          <h1 className="text-slate-900 text-center text-3xl font-semibold">
            Verify OTP
          </h1>
          <p className="text-slate-500 text-center mt-2">
            Enter the OTP sent to your email.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            {/* Email */}
            <div>
              <label className="text-slate-900 text-sm font-medium mb-2 block">
                Email
              </label>
              <input
                type="email"
                value={email}
                disabled
                className="w-full text-slate-900 text-sm border border-slate-300 px-4 py-3 rounded-md bg-gray-100"
              />
            </div>

            {/* OTP Input */}
            <div>
              <label className="text-slate-900 text-sm font-medium mb-2 block">
                OTP
              </label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
                className="w-full text-slate-900 text-sm border border-slate-300 px-4 py-3 rounded-md outline-blue-600"
                placeholder="Enter OTP"
              />
            </div>

            {/* OTP Timer */}
            <p className="text-center text-sm font-medium text-slate-600">
              OTP Expires In:{" "}
              <span className="text-gray-400 font-bold">
                {formatTime(otpExpireTime)}
              </span>
            </p>

            {/* Button */}
            <div className="mt-6">
              <button
                type="submit"
                disabled={loading || lockTime > 0}
                className={`w-full py-2 px-4 text-[15px] font-medium tracking-wide rounded-md text-white ${
                  lockTime > 0
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {loading
                  ? "Verifying..."
                  : lockTime > 0
                  ? `Locked (${formatTime(lockTime)})`
                  : "Verify OTP"}
              </button>
            </div>

            {/* Resend */}
            <p className="text-slate-900 text-sm text-center mt-6">
              Didn't receive an OTP?{" "}
              <span
                onClick={() => navigate("/forgot-password")}
                className="text-blue-600 hover:underline ml-1 cursor-pointer font-semibold"
              >
                Resend
              </span>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtpPage;
