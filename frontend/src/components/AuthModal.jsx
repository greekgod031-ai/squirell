import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

const AuthModal = ({ isOpen = true, onClose, initialMode = "signup" }) => {
  const { sendOtp, verifyOtp, login, loading } = useAuth();

  const [mode, setMode] = useState(initialMode); // "login" | "signup"
  const [step, setStep] = useState("form"); // "form" | "otp"

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpToken, setOtpToken] = useState("");

  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (isOpen === false) return null;

  const resetMessages = () => {
    setError("");
    setSuccessMsg("");
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setStep("form");
    setOtp("");
    resetMessages();
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    resetMessages();
    try {
      const res = await sendOtp({
        full_name: fullName,
        email,
        phone,
        password,
      });
      setOtpToken(res.otp_token);
      setSuccessMsg(res.message || "Verification OTP sent to your Gmail!");
      setStep("otp");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    resetMessages();
    try {
      await verifyOtp({ otp, otp_token: otpToken });
      if (onClose) onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    resetMessages();
    try {
      await login({ email, password });
      if (onClose) onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md rounded-2xl bg-[#111827] border border-gray-800 p-6 text-white shadow-2xl">
        {/* Close Button */}
        {onClose && (
          <button
            onClick={onClose}
            type="button"
            className="absolute right-4 top-4 text-gray-400 hover:text-white text-xl leading-none"
            aria-label="Close"
          >
            ✕
          </button>
        )}

        {/* Header */}
        <h2 className="text-xl font-bold text-white">
          {mode === "signup"
            ? "Create your Squirrel account"
            : "Welcome back to Squirrel"}
        </h2>
        <p className="text-xs text-gray-400 mt-1">
          {mode === "signup"
            ? "Enter your details to get a verification OTP on Gmail"
            : "Login with your registered Gmail and password"}
        </p>

        {/* Tabs */}
        <div className="grid grid-cols-2 gap-2 bg-[#1f2937] p-1 rounded-xl mt-5">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`py-2 text-sm font-medium rounded-lg transition ${
              mode === "login"
                ? "bg-[#111827] text-white shadow"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => switchMode("signup")}
            className={`py-2 text-sm font-medium rounded-lg transition ${
              mode === "signup"
                ? "bg-[#111827] text-white shadow"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Error Box */}
        {error && (
          <div className="mt-4 rounded-xl bg-red-950/60 border border-red-800 px-3.5 py-2.5 text-xs text-red-300">
            {error}
          </div>
        )}

        {/* Success Box */}
        {successMsg && (
          <div className="mt-4 rounded-xl bg-emerald-950/60 border border-emerald-800 px-3.5 py-2.5 text-xs text-emerald-300">
            {successMsg}
          </div>
        )}

        {/* LOGIN FORM */}
        {mode === "login" && (
          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs text-gray-300 mb-1">
                Gmail Address *
              </label>
              <input
                type="email"
                required
                placeholder="yourname@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl bg-[#1f2937] border border-gray-700 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-300 mb-1">
                Password *
              </label>
              <input
                type="password"
                required
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl bg-[#1f2937] border border-gray-700 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 py-2.5 text-sm font-semibold text-white transition"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        )}

        {/* SIGN UP STEP 1: DETAILS */}
        {mode === "signup" && step === "form" && (
          <form onSubmit={handleSendOtp} className="mt-5 space-y-3.5">
            <div>
              <label className="block text-xs text-gray-300 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="Krish Singh"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl bg-[#1f2937] border border-gray-700 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-300 mb-1">
                Gmail Address *
              </label>
              <input
                type="email"
                required
                placeholder="yourname@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl bg-[#1f2937] border border-gray-700 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-300 mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                placeholder="9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl bg-[#1f2937] border border-gray-700 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-300 mb-1">
                Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="Create a password (min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl bg-[#1f2937] border border-gray-700 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 py-2.5 text-sm font-semibold text-white transition mt-2"
            >
              {loading ? "Sending OTP to Gmail..." : "Send OTP to Gmail"}
            </button>
          </form>
        )}

        {/* SIGN UP STEP 2: OTP VERIFY */}
        {mode === "signup" && step === "otp" && (
          <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs text-gray-300 mb-1">
                Enter 6-Digit OTP sent to {email}
              </label>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full rounded-xl bg-[#1f2937] border border-gray-700 px-3.5 py-3 text-center text-lg tracking-[0.4em] font-bold text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 py-2.5 text-sm font-semibold text-white transition"
            >
              {loading ? "Verifying..." : "Verify OTP & Create Account"}
            </button>

            <div className="flex justify-between text-xs text-gray-400">
              <button
                type="button"
                onClick={() => {
                  setStep("form");
                  resetMessages();
                }}
                className="hover:text-white underline"
              >
                Edit Details
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleSendOtp}
                className="text-emerald-400 hover:text-emerald-300 underline"
              >
                Resend OTP
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AuthModal;