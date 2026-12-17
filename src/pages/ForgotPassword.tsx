import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  ShieldCheck,
  Loader2,
  CheckCircle2,
  LockKeyhole,
} from "lucide-react";
import { useForgotPassword } from "../network/auth/queries";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const forgotPasswordMutation = useForgotPassword();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    forgotPasswordMutation.mutate(
      { email: email.trim() },
      {
        onSuccess: () => {
          setSubmitted(true);
        },
        onError: (error) => {
          setError(
            error.response?.data?.message ||
              "Unable to process your request. Please try again."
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
                Check your email
              </h1>

              <p className="mt-3 text-sm leading-6 text-white/50">
                If an administrator account exists with that email address,
                you will receive a password reset link shortly.
              </p>

              <p className="mt-4 break-all text-sm font-medium text-white/80">
                {email}
              </p>

              <Link
                to="/"
                className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#E1161F] text-sm font-semibold text-white transition hover:bg-[#c9131b]"
              >
                <ArrowLeft size={17} />
                Back to login
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <h1 className="text-2xl font-bold">
                  Forgot your password?
                </h1>

                <p className="mt-2 text-sm leading-6 text-white/50">
                  Enter your administrator email address and we'll send you
                  instructions to reset your password.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="admin-forgot-email"
                    className="mb-2 block text-sm font-medium text-white/80"
                  >
                    Email address
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#15181E] px-4 transition focus-within:border-[#E1161F]">
                    <Mail size={18} className="shrink-0 text-white/40" />

                    <input
                      id="admin-forgot-email"
                      type="email"
                      autoComplete="email"
                      placeholder="admin@avendcrest.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-white/30"
                      required
                    />
                  </div>
                </div>

                {error && (
                  <p role="alert" className="text-sm text-red-400">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={forgotPasswordMutation.isPending}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#E1161F] text-sm font-semibold text-white transition hover:bg-[#c9131b] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {forgotPasswordMutation.isPending ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Sending instructions...
                    </>
                  ) : (
                    "Send reset instructions"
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

export default ForgotPassword;