import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Users, Landmark } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { register } from "../services/authApi";
import type { LoginPortal } from "../services/authApi";

export default function AuthPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [demoLogin, setDemoLogin] = useState(true);

  const [searchParams] = useSearchParams();

  const [portal, setPortal] = useState<LoginPortal>(
    searchParams.get("portal") === "government"
      ? "government"
      : "citizen"
  );
  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function switchPortal(next: LoginPortal) {
    setPortal(next);
    setMode("login");
    setEmail("");
    setPassword("");
    setFullName("");
    setError("");
    setSuccess("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const normalizedEmail = email.trim().toLowerCase();
    const domain = normalizedEmail.split("@").pop() || "";

    const validGovernmentDomain =
      domain === "gov.in" ||
      domain === "nic.in" ||
      domain.endsWith(".gov.in") ||
      domain.endsWith(".nic.in");

    if (portal === "citizen" && domain !== "gmail.com") {
      setError("Please enter a valid Gmail address.");
      return;
    }

    if (portal === "government" && !validGovernmentDomain) {
      setError("Please use an official .gov.in or .nic.in email address.");
      return;
    }

    if (demoLogin && mode === "login") {
      if (!password.trim()) {
        setError("Enter a demo password.");
        return;
      }

      setPassword("");

      navigate(
        portal === "citizen" ? "/demo" : "/demo-government",
        { replace: true }
      );
      return;
    }

    setLoading(true);

    try {
      if (mode === "register" && portal === "citizen") {
        await register(fullName, normalizedEmail, password);
        setMode("login");
        setPassword("");
        setSuccess("Account created. Please sign in.");
      } else {
        await login(normalizedEmail, password, portal);
        setPassword("");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full bg-slate-950 border border-slate-700 rounded-lg p-3 focus:outline-none focus:border-cyan-400";

  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md">

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-cyan-400 mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </Link>

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold">
            CivicFix <span className="text-cyan-400">AI</span>
          </h1>
          <p className="text-slate-400 mt-3">
            Beyond Complaints. Toward Root Causes.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8">

          <div className="grid grid-cols-2 gap-3 mb-8">
            <button
              type="button"
              disabled={loading}
              aria-pressed={portal === "citizen"}
              onClick={() => switchPortal("citizen")}
              className={`flex flex-col items-center gap-2 rounded-xl border p-4 transition-colors ${
                portal === "citizen"
                  ? "border-cyan-400 bg-cyan-950 text-cyan-300"
                  : "border-slate-700 bg-slate-800 text-slate-400"
              }`}
            >
              <Users className="w-6 h-6" />
              Citizen
            </button>

            <button
              type="button"
              disabled={loading}
              aria-pressed={portal === "government"}
              onClick={() => switchPortal("government")}
              className={`flex flex-col items-center gap-2 rounded-xl border p-4 transition-colors ${
                portal === "government"
                  ? "border-cyan-400 bg-cyan-950 text-cyan-300"
                  : "border-slate-700 bg-slate-800 text-slate-400"
              }`}
            >
              <Landmark className="w-6 h-6" />
              Government
            </button>
          </div>

          <h2 className="text-2xl font-semibold mb-2">
            {portal === "government"
              ? "Government Login"
              : mode === "register"
                ? "Create citizen account"
                : "Citizen Login"}
          </h2>

          <p className="text-slate-400 text-sm mb-6">
            {portal === "government"
              ? "For authorized officials and municipal employees."
              : "Access your civic infrastructure workspace."}
          </p>

          {mode === "login" && (
            <label className="flex items-center gap-3 mb-5 p-3 rounded-lg border border-cyan-800 bg-cyan-950">
              <input
                type="checkbox"
                checked={demoLogin}
                disabled={loading}
                onChange={e => {
                  setDemoLogin(e.target.checked);
                  setPassword("");
                  setError("");
                }}
              />
              <span>
                <span className="block text-sm font-semibold text-cyan-300">
                  Demo Login
                </span>
                <span className="block text-xs text-slate-400 mt-1">
                  Sample workspace only. No real account required.
                </span>
              </span>
            </label>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {mode === "register" && portal === "citizen" && (
              <div>
                <label htmlFor="fullName" className="block text-sm mb-2">
                  Full name
                </label>
                <input
                  id="fullName"
                  required
                  disabled={loading}
                  minLength={2}
                  maxLength={150}
                  autoComplete="name"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm mb-2">
                {portal === "citizen"
                  ? "Gmail address"
                  : "Official government email"}
              </label>

              <input
                id="email"
                type="email"
                required
                disabled={loading}
                autoComplete="username"
                placeholder={
                  portal === "citizen"
                    ? "yourname@gmail.com"
                    : "officer@department.gov.in"
                }
                value={email}
                onChange={e => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm mb-2">
                CivicFix password
              </label>

              <input
                id="password"
                type="password"
                required
                disabled={loading}
                minLength={mode === "register" ? 12 : 1}
                maxLength={128}
                autoComplete={
                  mode === "register"
                    ? "new-password"
                    : "current-password"
                }
                value={password}
                onChange={e => setPassword(e.target.value)}
                className={inputClass}
              />

              {mode === "register" && (
                <p className="text-xs text-slate-400 mt-2">
                  Create a separate CivicFix password with at least 12 characters.
                  Do not use your Google account password.
                </p>
              )}
            </div>

            {error && (
              <p role="alert" className="text-red-400 text-sm">
                {error}
              </p>
            )}

            {success && (
              <p role="status" className="text-green-400 text-sm">
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded-lg p-3 disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : mode === "register"
                  ? "Create account"
                  : portal === "citizen"
                    ? "Citizen Login"
                    : "Government Login"}
            </button>
          </form>

          {portal === "citizen" ? (
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError("");
                setSuccess("");
                setPassword("");
              }}
              className="w-full text-cyan-400 text-sm mt-6"
            >
              {mode === "login"
                ? "New citizen? Create an account"
                : "Already registered? Sign in"}
            </button>
          ) : (
            <div className="mt-6 p-4 bg-slate-950 border border-slate-800 rounded-lg">
              <p className="text-sm text-slate-300 font-medium">
                Restricted government access
              </p>
              <p className="text-xs text-slate-400 mt-2">
                Government accounts are provisioned by authorized
                administrators. Public registration is not available.
              </p>
            </div>
          )}

        </div>
      </div>
    </main>
  );
}


