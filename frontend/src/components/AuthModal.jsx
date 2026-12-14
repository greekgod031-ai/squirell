import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

export default function AuthModal(props) {
  const {
    isOpen = true,
    onClose,
    close,
    closeModal,
    onCloseModal,
    setIsOpen,
    setShowModal,
    setShowAuth,
  } = props;

  const auth = useAuth();
  const { sendOtp, verifyOtp, login, loading } = auth;

  const [tab, setTab] = useState("login"); // "login" | "signup"
  const [step, setStep] = useState("form"); // "form" | "otp"

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpToken, setOtpToken] = useState("");

  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [forceClosed, setForceClosed] = useState(false);

  useEffect(() => {
    if (isOpen) setForceClosed(false);
  }, [isOpen]);

  const closeAll = () => {
    setForceClosed(true);
    onClose?.();
    close?.();
    closeModal?.();
    onCloseModal?.();
    setIsOpen?.(false);
    setShowModal?.(false);
    setShowAuth?.(false);
    auth?.closeAuthModal?.();
    auth?.closeModal?.();
    auth?.setIsAuthModalOpen?.(false);
    auth?.setShowAuthModal?.(false);
    auth?.setAuthOpen?.(false);
  };

  if (isOpen === false || forceClosed) return null;

  const handleSuccessClose = () => {
    setError("");
    setSuccessMsg("Login successful!");
    setTimeout(() => {
      setSuccessMsg("");
      setStep("form");
      setOtp("");
      closeAll();
    }, 500);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    try {
      await login({ email: email.trim(), password });
      handleSuccessClose();
    } catch (err) {
      setError(err.message || "Invalid Gmail address or password.");
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!/^\d{10}$/.test(phone.trim())) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    try {
      const data = await sendOtp({
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      if (data?.otp_token) {
        setOtpToken(data.otp_token);
      }
      setStep("otp");
    } catch (err) {
      setError(err.message || "Failed to send OTP.");
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    try {
      await verifyOtp({ otp: otp.trim(), otp_token: otpToken });
      handleSuccessClose();
    } catch (err) {
      setError(err.message || "Invalid or expired OTP.");
    }
  };

  return (
    <div
      onClick={closeAll}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-[#0f172a] p-6 text-white shadow-2xl"
      >
        <button
          type="button"
          onClick={closeAll}
          className="absolute right-4 top-4 cursor-pointer text-lg text-slate-400 hover:text-white"
        >
          ✕
        </button>

        <h2 className="text-2xl font-bold">
          {tab === "login" ? "Welcome back to Squirrel" : "Create your Squirrel account"}
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          {tab === "login"
            ? "Login with your registered Gmail and password"
            : "Enter your details to get a verification OTP on Gmail"}
        </p>

        {/* Tabs */}
        <div className="mt-5 grid grid-cols-2 rounded-xl bg-slate-800/80 p-1">
          <button
            type="button"
            onClick={() => {
              setTab("login");
              setStep("form");
              setError("");
              setSuccessMsg("");
            }}
            className={`rounded-lg py-2 text-sm font-medium transition ${
              tab === "login" ? "bg-slate-900 text-white shadow" : "text-slate-400"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("signup");
              setStep("form");
              setError("");
              setSuccessMsg("");
            }}
            className={`rounded-lg py-2 text-sm font-medium transition ${
              tab === "signup" ? "bg-slate-900 text-white shadow" : "text-slate-400"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-sm font-medium text-emerald-300">
            {successMsg}
          </div>
        )}

        {/* LOGIN FORM */}
        {tab === "login" && (
          <form onSubmit={handleLogin} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs text-slate-300">Gmail Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gmail.com"
                className="w-full rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Password *</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        )}

        {/* SIGNUP STEP 1 */}
        {tab === "signup" && step === "form" && (
          <form onSubmit={handleSendOtp} className="mt-4 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs text-slate-300">Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Krish Singh"
                className="w-full rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Gmail Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gmail.com"
                className="w-full rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Phone Number *</label>
              <input
                type="tel"
                required
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="10-digit mobile number"
                className="w-full rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Password *</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                className="w-full rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
            >
              {loading ? "Sending OTP..." : "Send OTP to Gmail"}
            </button>
          </form>
        )}

        {/* SIGNUP STEP 2: OTP */}
        {tab === "signup" && step === "otp" && (
          <form onSubmit={handleVerifyOtp} className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs text-slate-300">
                Enter 6-Digit OTP sent to {email}
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="w-full rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-3 text-center text-lg font-bold tracking-[0.5em] outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
            >
              {loading ? "Verifying..." : "Verify OTP & Create Account"}
            </button>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setStep("form");
                  setError("");
                }}
                className="text-slate-400 underline hover:text-white"
              >
                Edit Details
              </button>
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={loading}
                className="text-emerald-400 hover:underline"
              >
                Resend OTP
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}