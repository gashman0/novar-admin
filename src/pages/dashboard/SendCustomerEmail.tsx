
import { useState } from "react";
import {
  ArrowLeft,
  Search,
  Mail,
  UserRound,
  Send,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { AxiosError } from "axios";

import { useUsers, useSendCustomerEmail } from "../../network/user/queries";
import type { AdminUser } from "../../network/user/types";

const SendCustomerEmail = () => {
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const {
    data,
    isPending,
    isError,
    isFetching,
  } = useUsers({
    page: 1,
    limit: 8,
    search,
    status: "All",
  });

  const sendEmailMutation = useSendCustomerEmail();

  const customers = data?.users ?? [];

  const handleSelectCustomer = (customer: AdminUser) => {
    setSelectedUser(customer);
    setSearch("");
    setFeedback(null);
  };

  const handleSendEmail = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedUser || !subject.trim() || !message.trim()) return;

    setFeedback(null);

    try {
      const response = await sendEmailMutation.mutateAsync({
        userId: selectedUser.id,
        payload: {
          subject: subject.trim(),
          message: message.trim(),
        },
      });

      setFeedback({
        type: "success",
        message: response.message || "Email sent successfully.",
      });

      setSubject("");
      setMessage("");
    } catch (error) {
      const axiosError = error as AxiosError<{ message: string }>;

      setFeedback({
        type: "error",
        message:
          axiosError.response?.data?.message ||
          "Unable to send email. Please try again.",
      });
    }
  };

  const isSending = sendEmailMutation.isPending;

  return (
    <div className="space-y-7 text-white">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/admin/contact-messages"
            className="mb-4 inline-flex items-center gap-2 text-sm text-white/50 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to Contact Messages
          </Link>

          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Send Customer Email
          </h2>

          <p className="mt-2 text-sm text-white/45">
            Compose and send an email directly to an individual customer.
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#D53E0F]/20 bg-[#D53E0F]/10 text-[#D53E0F]">
          <Mail size={22} />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        {/* Customer selection */}
        <section className="rounded-2xl border border-white/[0.07] bg-[#1C2028] p-5 sm:p-6">
          <div className="mb-5">
            <h3 className="text-lg font-semibold">Select Recipient</h3>
            <p className="mt-1 text-sm text-white/40">
              Search for a registered customer by name or email.
            </p>
          </div>

          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search customers..."
              className="w-full rounded-xl border border-white/10 bg-[#15181E] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#D53E0F]/60"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                aria-label="Clear search"
              >
                <X size={17} />
              </button>
            )}
          </div>

          {selectedUser && (
            <div className="mt-5 rounded-xl border border-[#D53E0F]/30 bg-[#D53E0F]/[0.06] p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D53E0F]/15 text-sm font-semibold text-[#D53E0F]">
                    {selectedUser.name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {selectedUser.name}
                    </p>
                    <p className="truncate text-xs text-white/45">
                      {selectedUser.email}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedUser(null);
                    setFeedback(null);
                  }}
                  className="rounded-lg p-1 text-white/40 transition hover:bg-white/10 hover:text-white"
                  aria-label="Remove selected customer"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="mt-3 flex items-center gap-2 text-xs text-[#D53E0F]">
                <CheckCircle2 size={14} />
                Selected recipient
              </div>
            </div>
          )}

          {!selectedUser && (
            <div className="mt-4 space-y-2">
              {search.trim() === "" ? (
                <div className="rounded-xl border border-dashed border-white/10 px-4 py-10 text-center">
                  <UserRound
                    size={24}
                    className="mx-auto text-white/25"
                  />
                  <p className="mt-3 text-sm text-white/45">
                    Search to find a customer.
                  </p>
                </div>
              ) : isPending || isFetching ? (
                <div className="flex items-center justify-center gap-2 py-10 text-sm text-white/45">
                  <LoaderCircle size={17} className="animate-spin" />
                  Searching customers...
                </div>
              ) : isError ? (
                <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-center text-sm text-red-400">
                  Unable to load customers. Please try again.
                </div>
              ) : customers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 px-4 py-10 text-center text-sm text-white/40">
                  No customers found.
                </div>
              ) : (
                customers.map((customer) => (
                  <button
                    key={customer.id}
                    type="button"
                    onClick={() => handleSelectCustomer(customer)}
                    className="flex w-full items-center gap-3 rounded-xl border border-white/[0.06] bg-[#15181E] p-3 text-left transition hover:border-[#D53E0F]/40 hover:bg-white/[0.03]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-sm font-semibold text-white/70">
                      {customer.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {customer.name}
                      </p>
                      <p className="truncate text-xs text-white/40">
                        {customer.email}
                      </p>
                    </div>

                    <span className="text-xs text-[#D53E0F]">
                      Select
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </section>

        {/* Email composer */}
        <section className="rounded-2xl border border-white/[0.07] bg-[#1C2028] p-5 sm:p-6">
          <div className="mb-5">
            <h3 className="text-lg font-semibold">Compose Email</h3>
            <p className="mt-1 text-sm text-white/40">
              Write your message and send it to the selected customer.
            </p>
          </div>

          {feedback && (
            <div
              className={`mb-5 flex items-start gap-3 rounded-xl border p-4 text-sm ${
                feedback.type === "success"
                  ? "border-emerald-400/20 bg-emerald-400/[0.06] text-emerald-400"
                  : "border-red-400/20 bg-red-400/[0.06] text-red-400"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              ) : (
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
              )}
              <p>{feedback.message}</p>
            </div>
          )}

          <form onSubmit={handleSendEmail} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-white/70">
                Recipient
              </label>

              <div className="rounded-xl border border-white/10 bg-[#15181E] px-4 py-3 text-sm">
                {selectedUser ? (
                  <span className="text-white/80">
                    {selectedUser.email}
                  </span>
                ) : (
                  <span className="text-white/30">
                    Select a customer first
                  </span>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="email-subject"
                className="mb-2 block text-sm font-medium text-white/70"
              >
                Email Subject
              </label>

              <input
                id="email-subject"
                type="text"
                value={subject}
                onChange={(event) => {
                  setSubject(event.target.value);
                  setFeedback(null);
                }}
                maxLength={150}
                required
                placeholder="Enter email subject"
                className="w-full rounded-xl border border-white/10 bg-[#15181E] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#D53E0F]/60"
              />
              <p className="mt-1 text-right text-xs text-white/30">
                {subject.length}/150
              </p>
            </div>

            <div>
              <label
                htmlFor="email-message"
                className="mb-2 block text-sm font-medium text-white/70"
              >
                Message
              </label>

              <textarea
                id="email-message"
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  setFeedback(null);
                }}
                maxLength={10000}
                required
                rows={9}
                placeholder="Write your email message here..."
                className="w-full resize-y rounded-xl border border-white/10 bg-[#15181E] px-4 py-3 text-sm leading-7 text-white outline-none transition placeholder:text-white/30 focus:border-[#D53E0F]/60"
              />

              <p className="mt-1 text-right text-xs text-white/30">
                {message.length}/10000
              </p>
            </div>

            <button
              type="submit"
              disabled={
                !selectedUser ||
                !subject.trim() ||
                !message.trim() ||
                isSending
              }
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D53E0F] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#B8320D] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isSending ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Sending Email...
                </>
              ) : (
                <>
                  <Send size={17} />
                  Send Email
                </>
              )}
            </button>

            <p className="text-center text-xs text-white/30">
              This email will only be sent to the selected customer.
            </p>
          </form>
        </section>
      </div>
    </div>
  );
};

export default SendCustomerEmail;
 