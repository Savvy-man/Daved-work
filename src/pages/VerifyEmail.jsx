import React, { useState } from "react";
import { MailCheck, AlertTriangle, RefreshCw } from "lucide-react";

export default function VerifyEmail({ initialEmail = "", onVerified, onBackToLogin }) {
  const [email, setEmail] = useState(
    initialEmail || localStorage.getItem("pendingVerificationEmail") || ""
  );
  const [code, setCode] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const API_URL =
    window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
      ? "https://inventory-backend-nvji.onrender.com"
      : "https://inventory-backend-nvji.onrender.com";

  const handleVerify = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setIsSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/auth/verify-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: code.trim() }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Verification failed.");

      // Store the newly issued JWT token and proceed to Dashboard
      localStorage.setItem("token", data.token);
      localStorage.removeItem("pendingVerificationEmail");
      if (onVerified) onVerified(data.data || data.user);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch(`${API_URL}/auth/resend-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not resend code.");
      setSuccessMsg(data.message);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md w-full space-y-6 bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
        <div className="text-center">
          <div className="flex justify-center">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-full">
              <MailCheck className="h-8 w-8" />
            </div>
          </div>
          <h2 className="mt-4 text-2xl font-extrabold text-slate-900">Verify Your Email</h2>
          <p className="mt-1 text-xs text-slate-500">
            Enter the 6-digit verification code sent to your email to unlock your access token.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-xs font-semibold">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              6-Digit Code
            </label>
            <input
              type="text"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="000000"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-center font-mono text-lg tracking-[0.4em] font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium shadow-sm transition-colors disabled:opacity-50"
          >
            {isSubmitting ? "Verifying..." : "Verify Email & Get Token"}
          </button>
        </form>

        <div className="flex items-center justify-between pt-2 text-xs">
          <button
            type="button"
            onClick={handleResend}
            className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-700 font-semibold"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Resend Code
          </button>
          {onBackToLogin && (
            <button
              type="button"
              onClick={onBackToLogin}
              className="text-slate-500 hover:text-slate-700 font-medium"
            >
              Back to Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
