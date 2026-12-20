
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Mail,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  CalendarDays,
  Filter,
  MessageSquare,
  Inbox,
  CheckCircle2,
  Archive,
  RefreshCw,
  Send,
  Reply,
} from "lucide-react";

import {
  useContactMessages,
  useUpdateContactMessageStatus,
  useReplyToContactMessage,
} from "../../network/user/queries";

import type {
  ContactMessage,
  ContactMessageStatus,
  ContactEnquiryType,
} from "../../network/user/types";

type ContactMessageWithReply = ContactMessage & {
  adminReply?: {
    subject: string | null;
    message: string | null;
    sentAt: string | null;
    emailId: string | null;
  } | null;
};

const statusStyles: Record<ContactMessageStatus, string> = {
  new: "bg-red-400/10 text-red-400",
  read: "bg-blue-400/10 text-blue-400",
  replied: "bg-emerald-400/10 text-emerald-400",
  closed: "bg-white/10 text-white/50",
};

const formatDate = (date: string) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

const formatDateTime = (date: string) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const emailStatusStyles = {
  sent: "text-emerald-400",
  failed: "text-red-400",
  pending: "text-amber-400",
};

const ContactMessages = () => {
  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState<
    ContactMessageStatus | "All"
  >("All");

  const [enquiryFilter, setEnquiryFilter] = useState<
    ContactEnquiryType | "All"
  >("All");

  const [selectedMessage, setSelectedMessage] =
    useState<ContactMessageWithReply | null>(null);

  const [currentPage, setCurrentPage] = useState(1);

  const [showReplyComposer, setShowReplyComposer] = useState(false);
  const [replyMessage, setReplyMessage] = useState("");

  const pageSize = 6;

  const {
    data,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useContactMessages({
    page: currentPage,
    limit: pageSize,
    search,
    status: statusFilter,
    enquiryType: enquiryFilter,
  });

  const updateStatusMutation = useUpdateContactMessageStatus();
  const replyMutation = useReplyToContactMessage();

  const messages = data?.messages ?? [];
  const statistics = data?.statistics;
  const pagination = data?.pagination;

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value as ContactMessageStatus | "All");
    setCurrentPage(1);
  };

  const handleEnquiryFilter = (value: string) => {
    setEnquiryFilter(value as ContactEnquiryType | "All");
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const closeMessageModal = () => {
    setSelectedMessage(null);
    setShowReplyComposer(false);
    setReplyMessage("");
    updateStatusMutation.reset();
    replyMutation.reset();
  };

  const handleViewMessage = (message: ContactMessage) => {
    setSelectedMessage(message);
    setShowReplyComposer(false);
    setReplyMessage("");
    updateStatusMutation.reset();
    replyMutation.reset();
  };

  const handleUpdateStatus = (status: ContactMessageStatus) => {
    if (!selectedMessage || selectedMessage.status === status) return;

    updateStatusMutation.mutate(
      {
        id: selectedMessage.id,
        payload: { status },
      },
      {
        onSuccess: () => {
          setSelectedMessage((current) =>
            current
              ? { ...current, status }
              : current
          );
        },
      }
    );
  };

  const handleOpenReplyComposer = () => {
    setShowReplyComposer(true);
    setReplyMessage("");
    replyMutation.reset();
  };

  const handleSendReply = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedMessage || !replyMessage.trim()) return;

    replyMutation.mutate(
      {
        id: selectedMessage.id,
        payload: {
          message: replyMessage.trim(),
        },
      },
      {
        onSuccess: (response) => {
          setSelectedMessage((current) =>
            current
              ? {
                  ...current,
                  status: response.contactMessage.status,
                  adminReply: response.contactMessage.adminReply,
                }
              : current
          );

          setReplyMessage("");
          setShowReplyComposer(false);
        },
      }
    );
  };

  const showingFrom =
    pagination && pagination.totalMessages > 0
      ? (pagination.page - 1) * pagination.limit + 1
      : 0;

  const showingTo = pagination
    ? Math.min(
        pagination.page * pagination.limit,
        pagination.totalMessages
      )
    : 0;

  return (
    <div className="space-y-7 text-white">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Contact Messages
          </h2>

          <p className="mt-2 text-sm text-white/45">
            Review and manage enquiries submitted through your contact form.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <Link
            to="/contact-messages/send-mail"
            className="flex items-center gap-2 rounded-lg bg-[#D53E0F] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#B8320C]"
          >
            <Send size={15} />
            Send Customer Email
          </Link>

          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#1C2028] px-3 py-2.5 text-xs text-white/50">
            <MessageSquare size={15} className="text-[#E1161F]" />
            {statistics?.totalMessages ?? 0} Total Messages
          </div>
        </div>
      </div>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-xl border border-white/10 bg-[#1C2028] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/50">Total Messages</p>
            <Inbox size={20} className="text-[#E1161F]" />
          </div>
          <h3 className="mt-3 text-3xl font-bold">
            {statistics?.totalMessages ?? 0}
          </h3>
          <p className="mt-2 text-xs text-white/40">
            All submitted enquiries
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#1C2028] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/50">New Messages</p>
            <Mail size={20} className="text-red-400" />
          </div>
          <h3 className="mt-3 text-3xl font-bold">
            {statistics?.newMessages ?? 0}
          </h3>
          <p className="mt-2 text-xs text-white/40">
            Awaiting review
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#1C2028] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/50">Read Messages</p>
            <Eye size={20} className="text-blue-400" />
          </div>
          <h3 className="mt-3 text-3xl font-bold">
            {statistics?.readMessages ?? 0}
          </h3>
          <p className="mt-2 text-xs text-white/40">
            Reviewed enquiries
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#1C2028] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/50">Replied</p>
            <CheckCircle2 size={20} className="text-emerald-400" />
          </div>
          <h3 className="mt-3 text-3xl font-bold">
            {statistics?.repliedMessages ?? 0}
          </h3>
          <p className="mt-2 text-xs text-white/40">
            Messages marked replied
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#1C2028] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/50">Closed</p>
            <Archive size={20} className="text-white/40" />
          </div>
          <h3 className="mt-3 text-3xl font-bold">
            {statistics?.closedMessages ?? 0}
          </h3>
          <p className="mt-2 text-xs text-white/40">
            Completed enquiries
          </p>
        </div>
      </section>

      {/* Messages list */}
      <section className="overflow-hidden rounded-xl border border-white/10 bg-[#1C2028]">
        {/* Search and filters */}
        <div className="flex flex-col gap-4 border-b border-white/10 p-4 sm:p-5">
          <div>
            <h3 className="font-semibold">All Enquiries</h3>
            <p className="mt-1 text-xs text-white/40">
              Search, review and manage customer enquiries.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/10 bg-[#15181E] px-3">
              <Search size={17} className="shrink-0 text-white/40" />

              <input
                type="text"
                placeholder="Search name, email or subject..."
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/30"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => handleSearch("")}
                  aria-label="Clear search"
                  className="text-white/40 hover:text-white"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="flex h-11 items-center gap-2 rounded-lg border border-white/10 bg-[#15181E] px-3">
              <Filter size={16} className="text-white/40" />

              <select
                value={statusFilter}
                onChange={(e) => handleStatusFilter(e.target.value)}
                className="w-full bg-transparent text-sm text-white outline-none sm:w-36"
              >
                <option value="All" className="bg-[#15181E]">
                  All Statuses
                </option>
                <option value="new" className="bg-[#15181E]">New</option>
                <option value="read" className="bg-[#15181E]">Read</option>
                <option value="replied" className="bg-[#15181E]">Replied</option>
                <option value="closed" className="bg-[#15181E]">Closed</option>
              </select>
            </div>

            <div className="flex h-11 items-center gap-2 rounded-lg border border-white/10 bg-[#15181E] px-3">
              <MessageSquare size={16} className="text-white/40" />

              <select
                value={enquiryFilter}
                onChange={(e) => handleEnquiryFilter(e.target.value)}
                className="w-full bg-transparent text-sm text-white outline-none sm:w-48"
              >
                <option value="All" className="bg-[#15181E]">
                  All Enquiry Types
                </option>
                <option value="General Enquiry" className="bg-[#15181E]">General Enquiry</option>
                <option value="Account Assistance" className="bg-[#15181E]">Account Assistance</option>
                <option value="Deposit Support" className="bg-[#15181E]">Deposit Support</option>
                <option value="Withdrawal Support" className="bg-[#15181E]">Withdrawal Support</option>
                <option value="Investment Enquiry" className="bg-[#15181E]">Investment Enquiry</option>
                <option value="Technical Issue" className="bg-[#15181E]">Technical Issue</option>
                <option value="Other" className="bg-[#15181E]">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* Loading state */}
        {isPending && (
          <div className="flex items-center justify-center gap-3 py-20 text-sm text-white/50">
            <RefreshCw size={17} className="animate-spin" />
            Loading contact messages...
          </div>
        )}

        {/* Error state */}
        {isError && (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <MessageSquare size={32} className="text-red-400" />

            <h4 className="mt-4 font-semibold">
              Unable to load contact messages
            </h4>

            <p className="mt-2 text-sm text-white/40">
              Something went wrong while retrieving enquiries.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-5 rounded-lg bg-[#E1161F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c9131b]"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Message data */}
        {!isPending && !isError && (
          <>
            <div className={isFetching ? "opacity-60" : ""}>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[950px] text-left">
                  <thead>
                    <tr className="border-b border-white/10 text-xs text-white/40">
                      <th className="px-5 py-4 font-medium">Customer</th>
                      <th className="px-5 py-4 font-medium">Subject</th>
                      <th className="px-5 py-4 font-medium">Enquiry Type</th>
                      <th className="px-5 py-4 font-medium">Submitted</th>
                      <th className="px-5 py-4 font-medium">Status</th>
                      <th className="px-5 py-4 font-medium">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {messages.map((message) => (
                      <tr
                        key={message.id}
                        className="border-b border-white/5 transition hover:bg-white/[0.02]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E1161F]/10 text-xs font-bold text-[#E1161F]">
                              {getInitials(message.name)}
                            </div>

                            <div className="min-w-0">
                              <p className="text-sm font-medium">
                                {message.name}
                              </p>
                              <p className="mt-1 text-xs text-white/40">
                                {message.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="max-w-[230px] px-5 py-4">
                          <p className="truncate text-sm font-medium">
                            {message.subject}
                          </p>
                          <p className="mt-1 truncate text-xs text-white/40">
                            {message.message}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-xs text-white/60">
                          {message.enquiryType}
                        </td>

                        <td className="px-5 py-4 text-xs text-white/50">
                          {formatDate(message.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-[11px] font-semibold capitalize ${statusStyles[message.status]}`}
                          >
                            {message.status}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => handleViewMessage(message)}
                            aria-label={`View message from ${message.name}`}
                            className="rounded-lg p-2 text-white/50 transition hover:bg-[#E1161F]/10 hover:text-[#E1161F]"
                          >
                            <Eye size={17} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile message cards */}
              <div className="divide-y divide-white/5 md:hidden">
                {messages.map((message) => (
                  <div key={message.id} className="space-y-4 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E1161F]/10 text-xs font-bold text-[#E1161F]">
                          {getInitials(message.name)}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {message.name}
                          </p>
                          <p className="truncate text-xs text-white/40">
                            {message.email}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${statusStyles[message.status]}`}
                      >
                        {message.status}
                      </span>
                    </div>

                    <div className="rounded-lg bg-[#15181E] p-3">
                      <p className="text-sm font-medium">
                        {message.subject}
                      </p>
                      <p className="mt-2 line-clamp-2 text-xs leading-5 text-white/45">
                        {message.message}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-white/50">
                          {message.enquiryType}
                        </p>
                        <p className="mt-1 text-xs text-white/40">
                          {formatDate(message.createdAt)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleViewMessage(message)}
                        className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs font-medium text-white/70 transition hover:bg-[#E1161F] hover:text-white"
                      >
                        <Eye size={15} />
                        View Message
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Empty state */}
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
                <Inbox size={32} className="text-white/20" />

                <h4 className="mt-4 font-semibold">
                  No messages found
                </h4>

                <p className="mt-2 text-sm text-white/40">
                  Try changing your search or filters.
                </p>
              </div>
            )}

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-white/40">
                Showing {showingFrom} - {showingTo} of{" "}
                {pagination?.totalMessages ?? 0} messages
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!pagination?.hasPreviousPage || isFetching}
                  onClick={() => handlePageChange(currentPage - 1)}
                  aria-label="Previous page"
                  className="rounded-lg border border-white/10 p-2 text-white/60 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronLeft size={17} />
                </button>

                <span className="px-2 text-xs text-white/60">
                  Page {pagination?.page ?? 1} of{" "}
                  {pagination?.totalPages ?? 0}
                </span>

                <button
                  type="button"
                  disabled={!pagination?.hasNextPage || isFetching}
                  onClick={() => handlePageChange(currentPage + 1)}
                  aria-label="Next page"
                  className="rounded-lg border border-white/10 p-2 text-white/60 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Message details modal */}
      {selectedMessage && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeMessageModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-message-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#1C2028] p-5 shadow-2xl sm:p-7"
          >
            {/* Modal heading */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="contact-message-title"
                  className="text-xl font-bold"
                >
                  Message Details
                </h3>

                <p className="mt-1 text-xs text-white/40">
                  Review and respond to the customer's enquiry.
                </p>
              </div>

              <button
                type="button"
                onClick={closeMessageModal}
                aria-label="Close message details"
                className="rounded-lg p-2 text-white/50 transition hover:bg-white/5 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            {/* Customer information */}
            <div className="mt-6 flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E1161F]/10 text-sm font-bold text-[#E1161F]">
                  {getInitials(selectedMessage.name)}
                </div>

                <div className="min-w-0">
                  <h4 className="truncate text-base font-semibold">
                    {selectedMessage.name}
                  </h4>

                  <p className="mt-1 truncate text-sm text-white/45">
                    {selectedMessage.email}
                  </p>
                </div>
              </div>

              <span
                className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyles[selectedMessage.status]}`}
              >
                {selectedMessage.status}
              </span>
            </div>

            <div className="mt-6 space-y-5">
              {/* Enquiry information */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-white/40">Enquiry Type</p>
                  <p className="mt-1 text-sm font-medium">
                    {selectedMessage.enquiryType}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-white/40">Submitted</p>
                  <p className="mt-1 flex items-center gap-2 text-sm font-medium">
                    <CalendarDays size={15} className="text-white/40" />
                    {formatDateTime(selectedMessage.createdAt)}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-white/40">Subject</p>
                <p className="mt-1 text-sm font-semibold">
                  {selectedMessage.subject}
                </p>
              </div>

              <div>
                <p className="text-xs text-white/40">Customer Message</p>
                <div className="mt-2 whitespace-pre-wrap break-words rounded-xl bg-[#15181E] p-4 text-sm leading-7 text-white/75">
                  {selectedMessage.message}
                </div>
              </div>

              {/* Email delivery information */}
              <div className="rounded-xl border border-white/10 p-4">
                <h4 className="text-sm font-semibold">
                  Email Delivery
                </h4>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-white/40">
                      Admin Notification
                    </p>
                    <p
                      className={`mt-1 text-sm font-semibold capitalize ${emailStatusStyles[selectedMessage.adminEmailStatus]}`}
                    >
                      {selectedMessage.adminEmailStatus}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-white/40">
                      Customer Acknowledgement
                    </p>
                    <p
                      className={`mt-1 text-sm font-semibold capitalize ${emailStatusStyles[selectedMessage.customerEmailStatus]}`}
                    >
                      {selectedMessage.customerEmailStatus}
                    </p>
                  </div>
                </div>
              </div>

              {/* Previous admin reply */}
              {selectedMessage.adminReply?.message && (
                <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.04] p-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={17} className="text-emerald-400" />
                    <h4 className="text-sm font-semibold">
                      Admin Reply Sent
                    </h4>
                  </div>

                  {selectedMessage.adminReply.subject && (
                    <p className="mt-3 text-xs text-white/45">
                      {selectedMessage.adminReply.subject}
                    </p>
                  )}

                  <div className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-white/75">
                    {selectedMessage.adminReply.message}
                  </div>

                  {selectedMessage.adminReply.sentAt && (
                    <p className="mt-3 text-xs text-white/40">
                      Sent on{" "}
                      {formatDateTime(selectedMessage.adminReply.sentAt)}
                    </p>
                  )}
                </div>
              )}

              {/* Status update */}
              <div>
                <label
                  htmlFor="message-status"
                  className="text-xs font-medium text-white/50"
                >
                  Update Message Status
                </label>

                <select
                  id="message-status"
                  value={selectedMessage.status}
                  disabled={
                    updateStatusMutation.isPending ||
                    replyMutation.isPending
                  }
                  onChange={(e) =>
                    handleUpdateStatus(
                      e.target.value as ContactMessageStatus
                    )
                  }
                  className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-[#15181E] px-3 text-sm text-white outline-none transition focus:border-[#E1161F] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                  <option value="closed">Closed</option>
                </select>

                {updateStatusMutation.isPending && (
                  <p className="mt-2 flex items-center gap-2 text-xs text-white/40">
                    <RefreshCw size={13} className="animate-spin" />
                    Updating message status...
                  </p>
                )}

                {updateStatusMutation.isError && (
                  <p className="mt-2 text-xs text-red-400">
                    {updateStatusMutation.error.response?.data?.message ||
                      "Unable to update the message status. Please try again."}
                  </p>
                )}

                {updateStatusMutation.isSuccess && (
                  <p className="mt-2 flex items-center gap-2 text-xs text-emerald-400">
                    <CheckCircle2 size={13} />
                    Message status updated successfully.
                  </p>
                )}
              </div>

              {/* Reply composer */}
              {showReplyComposer && (
                <form
                  onSubmit={handleSendReply}
                  className="space-y-4 rounded-xl border border-white/10 bg-[#15181E] p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Reply size={17} className="text-[#E1161F]" />
                      <h4 className="text-sm font-semibold">
                        Compose Reply
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowReplyComposer(false);
                        setReplyMessage("");
                        replyMutation.reset();
                      }}
                      className="rounded-lg p-1.5 text-white/40 transition hover:bg-white/5 hover:text-white"
                      aria-label="Close reply composer"
                    >
                      <X size={17} />
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="reply-recipient"
                      className="text-xs text-white/45"
                    >
                      Recipient
                    </label>

                    <input
                      id="reply-recipient"
                      type="email"
                      value={selectedMessage.email}
                      readOnly
                      className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-[#1C2028] px-3 text-sm text-white/70 outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reply-subject"
                      className="text-xs text-white/45"
                    >
                      Subject
                    </label>

                    <input
                      id="reply-subject"
                      type="text"
                      value={
                        /^re\s*:/i.test(selectedMessage.subject)
                          ? selectedMessage.subject
                          : `Re: ${selectedMessage.subject}`
                      }
                      readOnly
                      className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-[#1C2028] px-3 text-sm text-white/70 outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reply-message"
                      className="text-xs text-white/45"
                    >
                      Your Reply
                    </label>

                    <textarea
                      id="reply-message"
                      rows={7}
                      maxLength={5000}
                      required
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      placeholder="Write your response to the customer..."
                      disabled={replyMutation.isPending}
                      className="mt-2 w-full resize-y rounded-lg border border-white/10 bg-[#1C2028] p-3 text-sm leading-6 text-white outline-none placeholder:text-white/25 transition focus:border-[#E1161F] disabled:opacity-50"
                    />

                    <p className="mt-1 text-right text-[11px] text-white/35">
                      {replyMessage.length}/5000 characters
                    </p>
                  </div>

                  {replyMutation.isError && (
                    <div className="rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-xs leading-5 text-red-400">
                      {replyMutation.error.response?.data?.message ||
                        "Unable to send your reply. Please try again."}
                    </div>
                  )}

                  {replyMutation.isSuccess && (
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-3 text-xs text-emerald-400">
                      <CheckCircle2 size={15} />
                      Reply sent successfully.
                    </div>
                  )}

                  <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      disabled={replyMutation.isPending}
                      onClick={() => {
                        setShowReplyComposer(false);
                        setReplyMessage("");
                        replyMutation.reset();
                      }}
                      className="rounded-lg border border-white/10 px-5 py-3 text-sm font-medium text-white/70 transition hover:bg-white/5 disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={
                        !replyMessage.trim() ||
                        replyMutation.isPending
                      }
                      className="flex items-center justify-center gap-2 rounded-lg bg-[#E1161F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c9131b] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {replyMutation.isPending ? (
                        <>
                          <RefreshCw size={16} className="animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send size={16} />
                          Send Reply
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Modal footer */}
            {!showReplyComposer && (
              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeMessageModal}
                  className="rounded-lg border border-white/10 px-5 py-3 text-sm font-medium text-white/70 transition hover:bg-white/5"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={handleOpenReplyComposer}
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#E1161F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c9131b]"
                >
                  <Mail size={16} />
                  Reply to Customer
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactMessages;
