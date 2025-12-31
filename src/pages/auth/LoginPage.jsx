import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/auth/Auth.js";
import toast from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";
import { FaFacebook, FaGithub } from "react-icons/fa";

const Login = () => {
  const navigate = useNavigate();
  const { login, loading } = useAuthStore();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [lockUntil, setLockUntil] = useState(null); // timestamp in ms
  const [secondsLeft, setSecondsLeft] = useState(0);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Countdown timer for lock
  useEffect(() => {
    if (!lockUntil) return;

    const tick = () => {
      const now = Date.now();
      const timeLeft = Math.max(Math.floor((lockUntil - now) / 1000), 0);
      setSecondsLeft(timeLeft);
      if (timeLeft <= 0) setLockUntil(null);
    };

    tick(); // call immediately on lock start
    const interval = setInterval(tick, 1000);

    return () => clearInterval(interval);
  }, [lockUntil]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (secondsLeft > 0) return; // prevent submission while locked

    try {
      const res = await login(formData);
      if (res) {
        toast.success("Login successful!");
        navigate("/dashboard");
      }
    } catch (error) {
      // Handle lock info from backend
      if (error.lockUntil) {
        const lockTimeMs =
          typeof error.lockUntil === "string"
            ? new Date(error.lockUntil).getTime()
            : error.lockUntil;

        setLockUntil(lockTimeMs);
        setSecondsLeft(
          Math.max(Math.floor((lockTimeMs - Date.now()) / 1000), 0)
        );
      }

      toast.error(error.message || "Login failed");
    }
  };

  // format secondsLeft as mm:ss
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="lg:min-h-screen flex flex-col items-center justify-center p-6 bg-white">
      <div className="grid lg:grid-cols-2 items-center gap-10 max-w-6xl max-lg:max-w-lg w-full">
        <div>
          <h1 className="lg:text-5xl text-4xl font-bold text-slate-900 leading-tight">
            Seamless Login for Exclusive Access
          </h1>
          <p className="text-[15px] mt-6 text-slate-600 leading-relaxed">
            Test authentication app.
          </p>
          <p className="text-[15px] mt-6 lg:mt-12 text-slate-600">
            Don't have an account{" "}
            <span
              onClick={() => navigate("/register")}
              className="text-blue-600 font-medium hover:underline ml-1 cursor-pointer"
            >
              Register here
            </span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="max-w-md lg:ml-auto w-full">
          <h2 className="text-slate-900 text-3xl font-semibold mb-8">
            Sign in
          </h2>

          <div className="space-y-6">
            <div>
              <label className="text-sm text-slate-900 font-medium mb-2 block">
                Email
              </label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="bg-slate-100 w-full text-sm text-slate-900 px-4 py-3 rounded-md outline-0 border border-gray-200 focus:border-blue-600 focus:bg-transparent"
                placeholder="Enter Email"
              />
            </div>

            <div>
              <label className="text-sm text-slate-900 font-medium mb-2 block">
                Password
              </label>
              <input
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required
                className="bg-slate-100 w-full text-sm text-slate-900 px-4 py-3 rounded-md outline-0 border border-gray-200 focus:border-blue-600 focus:bg-transparent"
                placeholder="Enter Password"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-slate-300 rounded"
                />
                <label
                  htmlFor="remember-me"
                  className="ml-3 block text-sm text-slate-900"
                >
                  Remember me
                </label>
              </div>
              <div className="text-sm">
                <span
                  onClick={() => navigate("/forgot-password")}
                  className="text-blue-600 hover:text-blue-500 font-medium cursor-pointer"
                >
                  Forgot your password?
                </span>
              </div>
            </div>
          </div>

          <div className="mt-12">
            <button
              type="submit"
              disabled={loading || secondsLeft > 0}
              className="w-full shadow-xl py-2.5 px-4 text-[15px] font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {secondsLeft > 0
                ? `Locked (${formatTime(secondsLeft)})`
                : loading
                ? "Logging in..."
                : "Log in"}
            </button>
          </div>

          <div className="my-6 flex items-center gap-4">
            <hr className="w-full border-slate-300" />
            <p className="text-sm text-slate-900 text-center">or</p>
            <hr className="w-full border-slate-300" />
          </div>

          <div className="space-x-6 flex justify-center">
            {/* Google */}
            <button
              type="button"
              className="border border-gray-200 outline-0 cursor-pointer p-2 rounded-full shadow hover:scale-105 transition-transform "
            >
              <FcGoogle size={24} />
            </button>

            {/* Facebook */}
            <button
              type="button"
              className="border-0 outline-0 cursor-pointer p-2 rounded-full shadow hover:scale-105 transition-transform bg-blue-600 text-white"
            >
              <FaFacebook size={24} />
            </button>

            {/* LinkedIn */}
            <button
              type="button"
              className="border-0 outline-0 cursor-pointer p-2 rounded-full shadow hover:scale-105 transition-transform bg-black text-white"
            >
              <FaGithub size={24} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
