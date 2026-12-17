
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { useResetPassword } from "../network/auth/queries";

const ResetPassword = () => {
  const navigate = useNavigate();
  const { token } = useParams();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const resetPasswordMutation = useResetPassword();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Invalid password reset link.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    resetPasswordMutation.mutate(
      {
        token,
        password,
        confirmPassword,
      },
      {
        onSuccess: () => {
          setSubmitted(true);
        },
        onError: (error) => {
          setError(
            error.response?.data?.message ||
              "Unable to reset your password. Please try again."
          );
        },
      }
    );
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#15181E] px-4 py-10 text-white">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="mb-10 text-center">
          <div className="mb-5 flex items-center justify-center gap-3">
            <img
              src="/Avend Creast 8.svg"
              alt="AvendCrest"
              className="h-12 w-12 object-contain"
            />

            <span className="text-3xl font-bold tracking-wide">
              AvendCrest
            </span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#E1161F]/20 bg-[#E1161F]/10 px-4 py-2">
            <ShieldCheck size={16} className="text-[#E1161F]" />
            <span className="text-xs font-semibold uppercase tracking-widest text-white/80">
              Administrator Portal
            </span>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-white/10 bg-[#1C2028] p-6 shadow-2xl sm:p-8">
          {submitted ? (
            <div className="py-5 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
                <CheckCircle2 size={32} className="text-green-400" />
              </div>

              <h1 className="text-2xl font-bold">
                Password reset successful
              </h1>

              <p className="mt-3 text-sm leading-6 text-white/50">
                Your administrator password has been updated successfully.
                You can now sign in using your new password.
              </p>

              <button
                type="button"
                onClick={() => navigate("/", { replace: true })}
                className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#E1161F] text-sm font-semibold text-white transition hover:bg-[#c9131b]"
              >
                Go to administrator login
              </button>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <h1 className="text-2xl font-bold">
                  Reset your password
                </h1>

                <p className="mt-2 text-sm leading-6 text-white/50">
                  Create a new password for your administrator account.
                  Your password must contain at least 8 characters.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* New password */}
                <div>
                  <label
                    htmlFor="admin-new-password"
                    className="mb-2 block text-sm font-medium text-white/80"
                  >
                    New password
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#15181E] px-4 transition focus-within:border-[#E1161F]">
                    <LockKeyhole size={18} className="shrink-0 text-white/40" />

                    <input
                      id="admin-new-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Enter new password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-white/30"
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="shrink-0 text-white/40 transition hover:text-white"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Confirm password */}
                <div>
                  <label
                    htmlFor="admin-confirm-password"
                    className="mb-2 block text-sm font-medium text-white/80"
                  >
                    Confirm new password
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#15181E] px-4 transition focus-within:border-[#E1161F]">
                    <LockKeyhole size={18} className="shrink-0 text-white/40" />

                    <input
                      id="admin-confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-white/30"
                      required
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                      className="shrink-0 text-white/40 transition hover:text-white"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <p role="alert" className="text-sm text-red-400">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={resetPasswordMutation.isPending}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#E1161F] text-sm font-semibold text-white transition hover:bg-[#c9131b] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {resetPasswordMutation.isPending ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Updating password...
                    </>
                  ) : (
                    "Reset password"
                  )}
                </button>
              </form>

              <div className="mt-7 border-t border-white/10 pt-6">
                <Link
                  to="/"
                  className="flex items-center justify-center gap-2 text-sm text-white/50 transition hover:text-white"
                >
                  <ArrowLeft size={16} />
                  Back to administrator login
                </Link>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-white/30">
          <LockKeyhole size={13} />
          Secure administrator access
        </div>

        <p className="mt-3 text-center text-xs text-white/30">
          © {new Date().getFullYear()} AvendCrest. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;
