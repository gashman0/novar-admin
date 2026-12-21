
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Filter,
  ArrowDownToLine,
  Clock3,
  CheckCircle2,
  XCircle,
  Eye,
  X,
  Copy,
  Bitcoin,
  Wallet,
  CalendarDays,
  Hash,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";

import {
  useDeposits,
  useDepositDetail,
  useApproveDeposit,
  useRejectDeposit,
} from "../../network/user/queries";


type CryptoAsset = "BTC" | "ETH" | "USDT" | "BNB" | "SOL";
type DepositStatus = "Pending" | "Approved" | "Rejected";

type Deposit = {
  id: string;
  user: string;
  email: string;
  asset: CryptoAsset;
  network: string;
  amount: string;
  usdValue: string;
  txid: string;
  walletAddress: string;
  date: string;
  status: DepositStatus;
  proofImage: string;
};

const assetStyles: Record<CryptoAsset, string> = {
  BTC: "bg-orange-400/10 text-orange-400",
  ETH: "bg-indigo-400/10 text-indigo-400",
  USDT: "bg-emerald-400/10 text-emerald-400",
  BNB: "bg-yellow-400/10 text-yellow-400",
  SOL: "bg-purple-400/10 text-purple-400",
};

const statusStyles: Record<DepositStatus, string> = {
  Pending: "bg-amber-400/10 text-amber-400",
  Approved: "bg-emerald-400/10 text-emerald-400",
  Rejected: "bg-red-400/10 text-red-400",
};

const assetOptions = ["All", "BTC", "ETH", "USDT", "BNB", "SOL"];

const getErrorMessage = (error: unknown, fallback: string) => {
  if (
    error &&
    typeof error === "object" &&
    "response" in error
  ) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: string;
          };
        };
      }
    ).response;

    if (response?.data?.message) {
      return response.data.message;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
};

const Deposits = () => {
  const [search, setSearch] = useState("");
  const [assetFilter, setAssetFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedDeposit, setSelectedDeposit] = useState<Deposit | null>(
    null
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const navigate = useNavigate();

  const pageSize = 5;

  // Fetch all deposits
  const {
    data: depositsResponse,
    isLoading,
    isError,
    error,
    refetch: refetchDeposits,
  } = useDeposits();

  // Fetch details for the selected deposit
  const {
    data: depositDetailResponse,
    isLoading: isDetailLoading,
    isError: isDetailError,
    error: detailError,
  } = useDepositDetail(selectedDeposit?.id ?? "");

  // Deposit review mutations
  const approveMutation = useApproveDeposit();
  const rejectMutation = useRejectDeposit();

  // Use the deposits returned by the API
  const deposits: Deposit[] = depositsResponse?.deposits ?? [];

  // Prefer the detailed API response in the review modal.
  // Fall back to the selected list item while details are loading.
  const activeDeposit: Deposit | null =
    depositDetailResponse?.deposit ?? selectedDeposit;

  // Filter deposits
  const filteredDeposits = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return deposits.filter((deposit) => {
      const matchesSearch =
        deposit.user.toLowerCase().includes(normalizedSearch) ||
        deposit.email.toLowerCase().includes(normalizedSearch) ||
        deposit.id.toLowerCase().includes(normalizedSearch) ||
        deposit.txid.toLowerCase().includes(normalizedSearch);

      const matchesAsset =
        assetFilter === "All" || deposit.asset === assetFilter;

      const matchesStatus =
        statusFilter === "All" || deposit.status === statusFilter;

      return matchesSearch && matchesAsset && matchesStatus;
    });
  }, [deposits, search, assetFilter, statusFilter]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredDeposits.length / pageSize)
  );

  const paginatedDeposits = filteredDeposits.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Summary statistics
  const pendingCount = deposits.filter(
    (deposit) => deposit.status === "Pending"
  ).length;

  const approvedCount = deposits.filter(
    (deposit) => deposit.status === "Approved"
  ).length;

  const rejectedCount = deposits.filter(
    (deposit) => deposit.status === "Rejected"
  ).length;

  const pendingAmount = deposits
    .filter((deposit) => deposit.status === "Pending")
    .reduce((total, deposit) => {
      const value = Number(
        deposit.usdValue.replace(/[$,\s]/g, "")
      );

      return total + (Number.isFinite(value) ? value : 0);
    }, 0);

  // Approve deposit
  const handleApprove = async (deposit: Deposit) => {
    if (processingId) return;

    const confirmed = window.confirm(
      `Are you sure you want to approve deposit ${deposit.id}?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(deposit.id);

      await approveMutation.mutateAsync({
        depositId: deposit.id,
      });

      setSelectedDeposit(null);
      await refetchDeposits();
    } catch (error) {
      window.alert(
        getErrorMessage(error, "Failed to approve deposit.")
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Reject deposit
  const handleReject = async (deposit: Deposit) => {
    if (processingId) return;

    const reason = window.prompt(
      `Enter the reason for rejecting deposit ${deposit.id}:`
    );

    if (reason === null) return;

    if (!reason.trim()) {
      window.alert("A rejection reason is required.");
      return;
    }

    try {
      setProcessingId(deposit.id);

      await rejectMutation.mutateAsync({
        depositId: deposit.id,
        reason: reason.trim(),
      });

      setSelectedDeposit(null);
      await refetchDeposits();
    } catch (error) {
      window.alert(
        getErrorMessage(error, "Failed to reject deposit.")
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Copy text to clipboard
  const copyText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      window.alert("Copied to clipboard.");
    } catch {
      window.alert("Unable to copy this value.");
    }
  };

  // Filter handlers
  const handleFilters = (
    type: "asset" | "status",
    value: string
  ) => {
    setCurrentPage(1);

    if (type === "asset") {
      setAssetFilter(value);
    }

    if (type === "status") {
      setStatusFilter(value);
    }
  };

  // Open deposit review modal
  const openReview = (deposit: Deposit) => {
    setSelectedDeposit(deposit);
  };

  const closeReview = () => {
    if (processingId) return;
    setSelectedDeposit(null);
  };

  // Initial loading state
  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center text-white/60">
        <Loader2 size={25} className="animate-spin text-[#E1161F]" />
        <span className="ml-3 text-sm">Loading deposits...</span>
      </div>
    );
  }

  // API error state
  if (isError) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-8 text-center">
        <XCircle size={30} className="mx-auto text-red-400" />

        <h3 className="mt-4 font-semibold text-white">
          Unable to load deposits
        </h3>

        <p className="mt-2 text-sm text-white/50">
          {getErrorMessage(error, "Something went wrong while loading deposits.")}
        </p>

        <button
          type="button"
          onClick={() => refetchDeposits()}
          className="mt-5 rounded-lg bg-[#E1161F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c9131b]"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7 text-white">
      {/* Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Deposit Management
          </h2>

          <p className="mt-2 text-sm text-white/45">
            Review and manage cryptocurrency deposit submissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start">
          <button
            type="button"
            onClick={() => navigate("/deposits/fund-customer")}
            className="flex items-center gap-2 rounded-lg bg-[#E1161F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c9131b]"
          >
            <Wallet size={16} />
            Fund Customer
          </button>

          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#1C2028] px-3 py-2 text-xs text-white/50">
            <Wallet size={15} className="text-[#E1161F]" />
            Five supported cryptocurrencies
          </div>
        </div>
      </div>

      {/* Supported assets */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {assetOptions.slice(1).map((asset) => {
          const count = deposits.filter(
            (deposit) => deposit.asset === asset
          ).length;

          return (
            <button
              type="button"
              key={asset}
              onClick={() => handleFilters("asset", asset)}
              className={`rounded-xl border p-4 text-left transition ${
                assetFilter === asset
                  ? "border-[#E1161F]/60 bg-[#E1161F]/10"
                  : "border-white/10 bg-[#1C2028] hover:border-white/20"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                    assetStyles[asset as CryptoAsset]
                  }`}
                >
                  {asset}
                </span>

                <span className="text-xs text-white/40">
                  {count}
                </span>
              </div>

              <p className="mt-3 text-xs text-white/45">
                Deposit requests
              </p>
            </button>
          );
        })}
      </section>

      {/* Summary cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-[#1C2028] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/50">Total Requests</p>
            <ArrowDownToLine size={20} className="text-[#E1161F]" />
          </div>

          <h3 className="mt-3 text-3xl font-bold">
            {deposits.length}
          </h3>

          <p className="mt-2 text-xs text-white/40">
            All deposit submissions
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#1C2028] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/50">Pending</p>
            <Clock3 size={20} className="text-amber-400" />
          </div>

          <h3 className="mt-3 text-3xl font-bold">
            {pendingCount}
          </h3>

          <p className="mt-2 text-xs text-white/40">
            Awaiting review
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#1C2028] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/50">Approved</p>
            <CheckCircle2 size={20} className="text-emerald-400" />
          </div>

          <h3 className="mt-3 text-3xl font-bold">
            {approvedCount}
          </h3>

          <p className="mt-2 text-xs text-white/40">
            Successfully reviewed
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#1C2028] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/50">Pending Value</p>
            <Wallet size={20} className="text-[#E1161F]" />
          </div>

          <h3 className="mt-3 break-words text-2xl font-bold">
            ${pendingAmount.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </h3>

          <p className="mt-2 text-xs text-white/40">
            Pending USD equivalent
          </p>
        </div>
      </section>

      {/* Deposits table */}
      <section className="overflow-hidden rounded-xl border border-white/10 bg-[#1C2028]">
        {/* Filters */}
        <div className="flex flex-col gap-4 border-b border-white/10 p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h3 className="font-semibold">All Deposit Requests</h3>

            <p className="mt-1 text-xs text-white/40">
              Search and filter deposits by asset or status.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex h-11 items-center gap-2 rounded-lg border border-white/10 bg-[#15181E] px-3 sm:w-64">
              <Search size={17} className="shrink-0 text-white/40" />

              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search user, ID or TXID..."
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/30"
              />
            </div>

            <div className="flex h-11 items-center gap-2 rounded-lg border border-white/10 bg-[#15181E] px-3">
              <Filter size={16} className="text-white/40" />

              <select
                value={assetFilter}
                onChange={(e) => handleFilters("asset", e.target.value)}
                className="w-full bg-transparent text-sm text-white outline-none sm:w-28"
              >
                {assetOptions.map((asset) => (
                  <option
                    key={asset}
                    value={asset}
                    className="bg-[#15181E]"
                  >
                    {asset === "All" ? "All Assets" : asset}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex h-11 items-center gap-2 rounded-lg border border-white/10 bg-[#15181E] px-3">
              <select
                value={statusFilter}
                onChange={(e) => handleFilters("status", e.target.value)}
                className="w-full bg-transparent text-sm text-white outline-none sm:w-32"
              >
                <option value="All" className="bg-[#15181E]">
                  All Statuses
                </option>
                <option value="Pending" className="bg-[#15181E]">
                  Pending
                </option>
                <option value="Approved" className="bg-[#15181E]">
                  Approved
                </option>
                <option value="Rejected" className="bg-[#15181E]">
                  Rejected
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* Desktop table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[1000px] text-left">
            <thead>
              <tr className="border-b border-white/10 text-xs text-white/40">
                <th className="px-5 py-4 font-medium">Deposit ID</th>
                <th className="px-5 py-4 font-medium">User</th>
                <th className="px-5 py-4 font-medium">Asset / Network</th>
                <th className="px-5 py-4 font-medium">Amount</th>
                <th className="px-5 py-4 font-medium">Date</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Action</th>
              </tr>
            </thead>

            <tbody>
              {paginatedDeposits.map((deposit) => (
                <tr
                  key={deposit.id}
                  className="border-b border-white/5 transition hover:bg-white/[0.02]"
                >
                  <td className="px-5 py-4 text-xs font-medium text-white/70">
                    {deposit.id}
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm font-medium">
                      {deposit.user}
                    </p>

                    <p className="mt-1 text-xs text-white/40">
                      {deposit.email}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-md px-2 py-1 text-xs font-bold ${
                        assetStyles[deposit.asset]
                      }`}
                    >
                      {deposit.asset}
                    </span>

                    <p className="mt-2 text-xs text-white/40">
                      {deposit.network}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold">
                      {deposit.amount}
                    </p>

                    <p className="mt-1 text-xs text-white/40">
                      {deposit.usdValue}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-xs text-white/45">
                    {deposit.date}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                        statusStyles[deposit.status]
                      }`}
                    >
                      {deposit.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => openReview(deposit)}
                      aria-label={`Review ${deposit.id}`}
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

        {/* Mobile deposit cards */}
        <div className="divide-y divide-white/5 md:hidden">
          {paginatedDeposits.map((deposit) => (
            <div key={deposit.id} className="space-y-4 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">
                    {deposit.user}
                  </p>

                  <p className="mt-1 text-xs text-white/40">
                    {deposit.id}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                    statusStyles[deposit.status]
                  }`}
                >
                  {deposit.status}
                </span>
              </div>

              <div className="rounded-lg bg-[#15181E] p-3">
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`rounded-md px-2 py-1 text-xs font-bold ${
                      assetStyles[deposit.asset]
                    }`}
                  >
                    {deposit.asset}
                  </span>

                  <span className="text-xs text-white/40">
                    {deposit.network}
                  </span>
                </div>

                <p className="mt-3 text-lg font-bold">
                  {deposit.amount}
                </p>

                <p className="mt-1 text-xs text-white/40">
                  {deposit.usdValue}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-white/40">
                  {deposit.date}
                </p>

                <button
                  type="button"
                  onClick={() => openReview(deposit)}
                  className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs font-medium text-white/70 transition hover:bg-[#E1161F] hover:text-white"
                >
                  <Eye size={15} />
                  Review
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty state */}
        {paginatedDeposits.length === 0 && (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <Wallet size={32} className="text-white/20" />

            <h4 className="mt-4 font-semibold">
              No deposits found
            </h4>

            <p className="mt-2 text-sm text-white/40">
              Try adjusting your search or filters.
            </p>
          </div>
        )}

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-white/40">
            Showing{" "}
            {filteredDeposits.length === 0
              ? 0
              : (currentPage - 1) * pageSize + 1}
            {" - "}
            {Math.min(
              currentPage * pageSize,
              filteredDeposits.length
            )}
            {" of "}
            {filteredDeposits.length} deposits
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
              aria-label="Previous page"
              className="rounded-lg border border-white/10 p-2 text-white/60 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="px-2 text-xs text-white/60">
              Page {currentPage} of {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
              aria-label="Next page"
              className="rounded-lg border border-white/10 p-2 text-white/60 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </section>

      {/* Deposit review modal */}
      {selectedDeposit && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !processingId
            ) {
              closeReview();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="deposit-modal-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-[#1C2028] p-5 shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="deposit-modal-title"
                  className="text-xl font-bold"
                >
                  Review Deposit
                </h3>

                <p className="mt-1 text-xs text-white/40">
                  {selectedDeposit.id}
                </p>
              </div>

              <button
                type="button"
                disabled={!!processingId}
                onClick={closeReview}
                aria-label="Close deposit details"
                className="rounded-lg p-2 text-white/50 transition hover:bg-white/5 hover:text-white disabled:opacity-40"
              >
                <X size={19} />
              </button>
            </div>

            {/* Detail loading state */}
            {isDetailLoading ? (
              <div className="flex flex-col items-center justify-center py-16 text-white/50">
                <Loader2
                  size={27}
                  className="animate-spin text-[#E1161F]"
                />

                <p className="mt-3 text-sm">
                  Loading deposit details...
                </p>
              </div>
            ) : isDetailError ? (
              <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/5 p-5 text-center">
                <XCircle
                  size={25}
                  className="mx-auto text-red-400"
                />

                <p className="mt-3 text-sm text-red-400">
                  {getErrorMessage(
                    detailError,
                    "Unable to load deposit details."
                  )}
                </p>
              </div>
            ) : activeDeposit ? (
              <>
                {/* User and amount */}
                <div className="mt-6 rounded-xl bg-[#15181E] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-white/40">
                        Submitted by
                      </p>

                      <p className="mt-1 font-semibold">
                        {activeDeposit.user}
                      </p>

                      <p className="mt-1 text-xs text-white/40">
                        {activeDeposit.email}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        statusStyles[activeDeposit.status]
                      }`}
                    >
                      {activeDeposit.status}
                    </span>
                  </div>

                  <div className="mt-5 border-t border-white/10 pt-4">
                    <p className="text-xs text-white/40">
                      Deposit amount
                    </p>

                    <p className="mt-1 text-2xl font-bold">
                      {activeDeposit.amount}
                    </p>

                    <p className="mt-1 text-sm text-white/40">
                      {activeDeposit.usdValue}
                    </p>
                  </div>
                </div>

                {/* Deposit information */}
                <div className="mt-6 space-y-5">
                  <div className="flex items-start gap-3">
                    <Wallet
                      size={18}
                      className="mt-0.5 text-[#E1161F]"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-white/40">
                        Cryptocurrency
                      </p>

                      <p className="mt-1 text-sm font-semibold">
                        {activeDeposit.asset}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Bitcoin
                      size={18}
                      className="mt-0.5 text-[#E1161F]"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-white/40">
                        Network
                      </p>

                      <p className="mt-1 text-sm font-semibold">
                        {activeDeposit.network}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Hash
                      size={18}
                      className="mt-0.5 text-[#E1161F]"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-white/40">
                        Transaction ID (TXID)
                      </p>

                      <div className="mt-1 flex items-center gap-2">
                        <p className="break-all text-xs font-medium text-white/80">
                          {activeDeposit.txid}
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            copyText(activeDeposit.txid)
                          }
                          aria-label="Copy transaction ID"
                          className="shrink-0 text-white/40 hover:text-white"
                        >
                          <Copy size={15} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Wallet
                      size={18}
                      className="mt-0.5 text-[#E1161F]"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-white/40">
                        Receiving Wallet Address
                      </p>

                      <div className="mt-1 flex items-start gap-2">
                        <p className="break-all text-xs text-white/80">
                          {activeDeposit.walletAddress}
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            copyText(activeDeposit.walletAddress)
                          }
                          aria-label="Copy wallet address"
                          className="shrink-0 text-white/40 hover:text-white"
                        >
                          <Copy size={15} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <CalendarDays
                      size={18}
                      className="mt-0.5 text-[#E1161F]"
                    />

                    <div>
                      <p className="text-xs text-white/40">
                        Submission Date
                      </p>

                      <p className="mt-1 text-sm font-medium">
                        {activeDeposit.date}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Evidence */}
                <div className="mt-6 border-t border-white/10 pt-5">
                  <div className="mb-3 flex items-center gap-2">
                    <ImageIcon
                      size={17}
                      className="text-[#E1161F]"
                    />

                    <p className="text-sm font-semibold">
                      Payment Evidence
                    </p>
                  </div>

                  {activeDeposit.proofImage ? (
                    <img
                      src={activeDeposit.proofImage}
                      alt="User payment evidence"
                      className="max-h-64 w-full rounded-xl border border-white/10 object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#15181E] px-4 py-8 text-center">
                      <ImageIcon
                        size={26}
                        className="text-white/20"
                      />

                      <p className="mt-3 text-sm text-white/50">
                        No payment screenshot available
                      </p>
                    </div>
                  )}
                </div>

                {/* Verification reminder */}
                {activeDeposit.status === "Pending" && (
                  <div className="mt-5 rounded-xl border border-amber-400/10 bg-amber-400/5 p-4">
                    <p className="text-xs leading-5 text-amber-300/80">
                      Verify the transaction directly on the
                      appropriate blockchain explorer. Confirm the
                      receiving address, asset, network, amount,
                      transaction status, and confirmations. Check
                      that the TXID has not already been credited
                      before approving.
                    </p>
                  </div>
                )}

                {/* Actions */}
                {activeDeposit.status === "Pending" ? (
                  <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      disabled={!!processingId}
                      onClick={() => handleReject(activeDeposit)}
                      className="flex items-center justify-center gap-2 rounded-lg border border-red-500/20 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {processingId === activeDeposit.id &&
                      rejectMutation.isPending ? (
                        <Loader2
                          size={17}
                          className="animate-spin"
                        />
                      ) : (
                        <XCircle size={17} />
                      )}

                      Reject Deposit
                    </button>

                    <button
                      type="button"
                      disabled={!!processingId}
                      onClick={() => handleApprove(activeDeposit)}
                      className="flex items-center justify-center gap-2 rounded-lg bg-[#E1161F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c9131b] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {processingId === activeDeposit.id &&
                      approveMutation.isPending ? (
                        <>
                          <Loader2
                            size={17}
                            className="animate-spin"
                          />
                          Processing...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={17} />
                          Approve Deposit
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="mt-7 flex items-center justify-between gap-3">
                    <p className="text-xs text-white/40">
                      This deposit has already been reviewed.
                    </p>

                    <button
                      type="button"
                      onClick={closeReview}
                      className="rounded-lg border border-white/10 px-5 py-3 text-sm font-medium text-white/70 hover:bg-white/5"
                    >
                      Close
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="py-12 text-center text-sm text-white/50">
                Deposit details could not be found.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Deposits;
