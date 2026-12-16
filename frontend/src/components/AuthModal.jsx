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
  const { sendOtp, verifyOtp, login, sendForgotOtp, resetPassword, loading } = auth;

  // "login" | "signup" | "forgot"
  const [view, setView] = useState("login");
  // "gmail" | "mobile"
  const [loginMethod, setLoginMethod] = useState("gmail");
  // "form" | "otp"
  const [step, setStep] = useState("form");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpToken, setOtpToken] = useState("");
  const [resetToken, setResetToken] = useState("");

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

  const resetAlerts = () => {
    setError("");
    setSuccessMsg("");
  };

  const handleSuccessClose = (msg = "Login successful!") => {
    setError("");
    setSuccessMsg(msg);
    setTimeout(() => {
      setSuccessMsg("");
      setStep("form");
      setOtp("");
      closeAll();
    }, 600);
  };

  // LOGIN (Gmail OR +91 Mobile)
  const handleLogin = async (e) => {
    e.preventDefault();
    resetAlerts();

    if (loginMethod === "mobile" && !/^\d{10}$/.test(phone.trim())) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    const identifier = loginMethod === "gmail" ? email.trim() : `+91${phone.trim()}`;

    try {
      await login({ email: identifier, identifier, password });
      handleSuccessClose("Login successful!");
    } catch (err) {
      setError(err.message || "Invalid credentials.");
    }
  };

  // SIGNUP STEP 1: SEND OTP
  const handleSendSignupOtp = async (e) => {
    e.preventDefault();
    resetAlerts();

    if (!/^\d{10}$/.test(phone.trim())) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      const data = await sendOtp({
        full_name: fullName.trim(),
        email: email.trim(),
        phone: `+91${phone.trim()}`,
        password,
      });
      if (data?.otp_token) setOtpToken(data.otp_token);
      setStep("otp");
    } catch (err) {
      setError(err.message || "Failed to send OTP.");
    }
  };

  // SIGNUP STEP 2: VERIFY OTP
  const handleVerifySignupOtp = async (e) => {
    e.preventDefault();
    resetAlerts();
    try {
      await verifyOtp({ otp: otp.trim(), otp_token: otpToken });
      handleSuccessClose("Account created & logged in!");
    } catch (err) {
      setError(err.message || "Invalid or expired OTP.");
    }
  };

  // FORGOT PASSWORD STEP 1: SEND GMAIL OTP
  const handleSendForgotOtp = async (e) => {
    e.preventDefault();
    resetAlerts();
    try {
      const data = await sendForgotOtp({ email: email.trim() });
      if (data?.reset_token) setResetToken(data.reset_token);
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setStep("otp");
      setSuccessMsg("6-digit OTP sent to your Gmail.");
    } catch (err) {
      setError(err.message || "Failed to send password reset OTP.");
    }
  };

  // FORGOT PASSWORD STEP 2: VERIFY OTP & SET NEW PASSWORD
  const handleResetPassword = async (e) => {
    e.preventDefault();
    resetAlerts();

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    try {
      await resetPassword({
        otp: otp.trim(),
        reset_token: resetToken,
        new_password: newPassword,
      });
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setPassword("");
      setLoginMethod("gmail");
      setStep("form");
      setView("login");
      setSuccessMsg("Password updated! Please login with your new password.");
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
          {view === "login" && "Welcome back to Squirrel"}
          {view === "signup" && "Create your Squirrel account"}
          {view === "forgot" && "Reset your password"}
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          {view === "login" && "Login with your registered Gmail or +91 mobile number"}
          {view === "signup" && "Enter your details to get a verification OTP on Gmail"}
          {view === "forgot" &&
            (step === "form"
              ? "Enter your registered Gmail to receive a reset OTP"
              : `Enter the OTP sent to ${email} and set a new password`)}
        </p>

        {/* Main Login / Sign Up Tabs */}
        {view !== "forgot" && (
          <div className="mt-5 grid grid-cols-2 rounded-xl bg-slate-800/80 p-1">
            <button
              type="button"
              onClick={() => {
                setView("login");
                setStep("form");
                resetAlerts();
              }}
              className={`rounded-lg py-2 text-sm font-medium transition ${
                view === "login" ? "bg-slate-900 text-white shadow" : "text-slate-400"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setView("signup");
                setStep("form");
                resetAlerts();
              }}
              className={`rounded-lg py-2 text-sm font-medium transition ${
                view === "signup" ? "bg-slate-900 text-white shadow" : "text-slate-400"
              }`}
            >
              Sign Up
            </button>
          </div>
        )}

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

        {/* ================= LOGIN VIEW ================= */}
        {view === "login" && (
          <form onSubmit={handleLogin} className="mt-4 space-y-4">
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setLoginMethod("gmail");
                  resetAlerts();
                }}
                className={`rounded-lg border px-3 py-1.5 font-medium transition ${
                  loginMethod === "gmail"
                    ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300"
                    : "border-slate-700 text-slate-400 hover:text-white"
                }`}
              >
                Gmail
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginMethod("mobile");
                  resetAlerts();
                }}
                className={`rounded-lg border px-3 py-1.5 font-medium transition ${
                  loginMethod === "mobile"
                    ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300"
                    : "border-slate-700 text-slate-400 hover:text-white"
                }`}
              >
                +91 Mobile
              </button>
            </div>

            {loginMethod === "gmail" ? (
              <div>
                <label className="mb-1 block text-xs text-slate-300">Gmail Address *</label>
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  className="w-full rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>
            ) : (
              <div>
                <label className="mb-1 block text-xs text-slate-300">Mobile Number *</label>
                <div className="flex overflow-hidden rounded-xl border border-slate-700 bg-slate-800/70 focus-within:border-emerald-500">
                  <span className="flex select-none items-center border-r border-slate-700 bg-slate-900/90 px-3.5 text-sm font-semibold text-emerald-400">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="10-digit mobile number"
                    className="w-full bg-transparent px-3.5 py-2.5 text-sm outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs text-slate-300">Password *</label>
                <button
                  type="button"
                  onClick={() => {
                    setView("forgot");
                    setStep("form");
                    resetAlerts();
                  }}
                  className="text-xs font-medium text-emerald-400 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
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

        {/* ================= FORGOT PASSWORD VIEW ================= */}
        {view === "forgot" && step === "form" && (
          <form onSubmit={handleSendForgotOtp} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs text-slate-300">Registered Gmail Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gmail.com"
                className="w-full rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
            >
              {loading ? "Sending OTP..." : "Send Reset OTP to Gmail"}
            </button>

            <button
              type="button"
              onClick={() => {
                setView("login");
                setStep("form");
                resetAlerts();
              }}
              className="w-full text-center text-xs text-slate-400 hover:text-white"
            >
              ← Back to Login
            </button>
          </form>
        )}

        {view === "forgot" && step === "otp" && (
          <form onSubmit={handleResetPassword} className="mt-4 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs text-slate-300">6-Digit OTP *</label>
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="w-full rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-2.5 text-center text-lg font-bold tracking-[0.5em] outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300">New Password *</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300">Confirm New Password *</label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
            >
              {loading ? "Updating Password..." : "Verify OTP & Reset Password"}
            </button>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setStep("form");
                  resetAlerts();
                }}
                className="text-slate-400 underline hover:text-white"
              >
                Change Gmail
              </button>
              <button
                type="button"
                onClick={handleSendForgotOtp}
                disabled={loading}
                className="text-emerald-400 hover:underline"
              >
                Resend OTP
              </button>
            </div>
          </form>
        )}

        {/* ================= SIGNUP VIEW ================= */}
        {view === "signup" && step === "form" && (
          <form onSubmit={handleSendSignupOtp} className="mt-4 space-y-3.5">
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
              <div className="flex overflow-hidden rounded-xl border border-slate-700 bg-slate-800/70 focus-within:border-emerald-500">
                <span className="flex select-none items-center border-r border-slate-700 bg-slate-900/90 px-3.5 text-sm font-semibold text-emerald-400">
                  +91
                </span>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  placeholder="10-digit mobile number"
                  className="w-full bg-transparent px-3.5 py-2.5 text-sm outline-none"
                />
              </div>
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

        {view === "signup" && step === "otp" && (
          <form onSubmit={handleVerifySignupOtp} className="mt-4 space-y-4">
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
                  resetAlerts();
                }}
                className="text-slate-400 underline hover:text-white"
              >
                Edit Details
              </button>
              <button
                type="button"
                onClick={handleSendSignupOtp}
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
