
import { useMemo, useState } from "react";
import {
  ArrowDownToLine,
  Search,
  Filter,
  Eye,
  X,
  CheckCircle2,
  XCircle,
  Clock,
  Wallet,
  Copy,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  RefreshCw,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import queryKeys from "../../network/query-keys";
import {
  useWithdrawals,
  useWithdrawalDetail,
  useProcessWithdrawal,
  useCompleteWithdrawal,
  useRejectWithdrawal,
  useFailWithdrawal,
} from "../../network/user/queries";
import type {
  CryptoAsset,
  WithdrawalStatus,
} from "../../network/user/types"; 

const assetStyles: Record<CryptoAsset, string> = {
  BTC: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  ETH: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  USDT: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  BNB: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  SOL: "bg-purple-500/10 text-purple-400 border-purple-500/20",
};

const statusStyles: Record<WithdrawalStatus, string> = {
  pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  processing: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  completed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  rejected: "bg-red-500/10 text-red-400 border-red-500/20",
  failed: "bg-rose-500/10 text-rose-400 border-rose-500/20",
};

const formatAmount = (amount: number, asset: CryptoAsset) =>
  `${Number(amount).toLocaleString("en-US", {
    maximumFractionDigits: 8,
  })} ${asset}`;

const formatUSD = (amount: number) =>
  Number(amount || 0).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });

const formatDate = (date?: string | null) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getErrorMessage = (error: unknown) => {
  const axiosError = error as {
    response?: {
      data?: {
        message?: string;
      };
    };
    message?: string;
  };

  return (
    axiosError.response?.data?.message ||
    axiosError.message ||
    "Something went wrong. Please try again."
  );
};

export default function Withdrawals() {
  const [search, setSearch] = useState("");
  const [assetFilter, setAssetFilter] = useState<CryptoAsset | "All">("All");
  const [statusFilter, setStatusFilter] = useState<
    WithdrawalStatus | "All"
  >("All");

  const [currentPage, setCurrentPage] = useState(1);
  const [selectedWithdrawalId, setSelectedWithdrawalId] =
    useState<string | null>(null);

  const [txHash, setTxHash] = useState("");
  const [reason, setReason] = useState("");
  const [actionError, setActionError] = useState("");

  const queryClient = useQueryClient();

  const itemsPerPage = 10;

  // Server-side list, filters and pagination.
  const params = useMemo(
    () => ({
      search: search.trim(),
      asset: assetFilter,
      status: statusFilter,
      page: currentPage,
      limit: itemsPerPage,
    }),
    [search, assetFilter, statusFilter, currentPage]
  );

  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = useWithdrawals(params);

  // Fetch full details when a request is opened.
  const {
    data: detailData,
    isLoading: isDetailLoading,
    isError: isDetailError,
    error: detailError,
  } = useWithdrawalDetail(selectedWithdrawalId || "");

  // Admin actions.
  const processMutation = useProcessWithdrawal();
  const completeMutation = useCompleteWithdrawal();
  const rejectMutation = useRejectWithdrawal();
  const failMutation = useFailWithdrawal();

  const summary = data?.summary;
  const withdrawals = data?.withdrawals || [];
  const pagination = data?.pagination;

  const selectedWithdrawal = detailData?.withdrawal;

  const isProcessingAction =
    processMutation.isPending ||
    completeMutation.isPending ||
    rejectMutation.isPending ||
    failMutation.isPending;

  const totalPages = Math.max(pagination?.totalPages || 1, 1);

  const resetFilters = () => {
    setSearch("");
    setAssetFilter("All");
    setStatusFilter("All");
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleAssetChange = (value: string) => {
    setAssetFilter(value as CryptoAsset | "All");
    setCurrentPage(1);
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value as WithdrawalStatus | "All");
    setCurrentPage(1);
  };

  const openReview = (withdrawalId: string) => {
    setSelectedWithdrawalId(withdrawalId);
    setTxHash("");
    setReason("");
    setActionError("");
  };

  const closeReview = () => {
    if (isProcessingAction) return;

    setSelectedWithdrawalId(null);
    setTxHash("");
    setReason("");
    setActionError("");
  };

  const copyText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      window.prompt("Copy this value:", value);
    }
  };

  // Move pending request into processing.
const handleProcess = async () => {
  if (!selectedWithdrawal) return;

  setActionError("");

  try {
    await processMutation.mutateAsync({
      withdrawalId: selectedWithdrawal.id,
    });

    // Explicitly refresh the selected withdrawal details.
    await queryClient.invalidateQueries({
      queryKey: [
        queryKeys.users.getWithdrawalDetail,
        selectedWithdrawal.id,
      ],
    });

    // Refresh all withdrawal list variations (filters/pages).
    await queryClient.invalidateQueries({
      queryKey: [queryKeys.users.getWithdrawals],
    });
  } catch (error) {
    setActionError(getErrorMessage(error));
  }
};

  // Complete after the cryptocurrency has actually been sent.
  const handleComplete = async () => {
    if (!selectedWithdrawal) return;

    const hash = txHash.trim();

    if (!hash) {
      setActionError("Enter the blockchain transaction hash.");
      return;
    }

    setActionError("");

    try {
      await completeMutation.mutateAsync({
        withdrawalId: selectedWithdrawal.id,
        payload: {
          txHash: hash,
        },
      });

      setTxHash("");
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  };

  // Reject pending request and refund the gross amount.
  const handleReject = async () => {
    if (!selectedWithdrawal) return;

    if (!reason.trim()) {
      setActionError("Please provide a rejection reason.");
      return;
    }

    const confirmed = window.confirm(
      "Reject this withdrawal? The full gross amount will be refunded to the investor's wallet."
    );

    if (!confirmed) return;

    setActionError("");

    try {
      await rejectMutation.mutateAsync({
        withdrawalId: selectedWithdrawal.id,
        reason: reason.trim(),
      });

      setReason("");
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  };

  // Fail a processing request only after confirming no transfer was sent.
  const handleFail = async () => {
    if (!selectedWithdrawal) return;

    if (!reason.trim()) {
      setActionError("Please provide a failure reason.");
      return;
    }

    const confirmed = window.confirm(
      "Have you confirmed that the cryptocurrency was NOT sent? This action marks the withdrawal as failed and refunds the investor's full gross amount."
    );

    if (!confirmed) return;

    setActionError("");

    try {
      await failMutation.mutateAsync({
        withdrawalId: selectedWithdrawal.id,
        reason: reason.trim(),
      });

      setReason("");
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  };

  const getStatusLabel = (status: WithdrawalStatus) =>
    status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <div className="space-y-6 pb-10">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-[#E1161F]">
              <ArrowDownToLine size={21} />
            </div>

            <h1 className="text-xl font-semibold text-white sm:text-2xl">
              Withdrawals
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-400">
            Review and manage investor withdrawal requests.
          </p>
        </div>

        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-300 transition hover:bg-white/5 disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={isFetching ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Requests"
          value={summary?.totalRequests ?? 0}
          description="All withdrawal requests"
          icon={<Wallet size={19} />}
          iconColor="text-blue-400"
          iconBg="bg-blue-500/10"
        />

        <StatCard
          title="Pending"
          value={summary?.pending ?? 0}
          description={`${formatUSD(summary?.pendingValueUSD ?? 0)} awaiting review`}
          icon={<Clock size={19} />}
          iconColor="text-amber-400"
          iconBg="bg-amber-500/10"
        />

        <StatCard
          title="Processing"
          value={summary?.processing ?? 0}
          description="Transfers being handled"
          icon={<RefreshCw size={19} />}
          iconColor="text-blue-400"
          iconBg="bg-blue-500/10"
        />

        <StatCard
          title="Completed"
          value={summary?.completed ?? 0}
          description={`${summary?.rejected ?? 0} rejected · ${summary?.failed ?? 0} failed`}
          icon={<CheckCircle2 size={19} />}
          iconColor="text-emerald-400"
          iconBg="bg-emerald-500/10"
        />
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-white/10 bg-[#1B1F27] p-4">
        <div className="mb-4 flex items-center gap-2 text-sm font-medium text-gray-300">
          <Filter size={16} />
          Filter withdrawal requests
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search user, ID, wallet..."
              className="w-full rounded-lg border border-white/10 bg-[#15181E] py-2.5 pl-10 pr-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-red-500/50"
            />
          </div>

          <select
            value={assetFilter}
            onChange={(event) => handleAssetChange(event.target.value)}
            className="w-full rounded-lg border border-white/10 bg-[#15181E] px-3 py-2.5 text-sm text-gray-300 outline-none focus:border-red-500/50"
          >
            <option value="All">All cryptocurrencies</option>
            <option value="BTC">Bitcoin (BTC)</option>
            <option value="ETH">Ethereum (ETH)</option>
            <option value="USDT">Tether (USDT)</option>
            <option value="BNB">BNB</option>
            <option value="SOL">Solana (SOL)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => handleStatusChange(event.target.value)}
            className="w-full rounded-lg border border-white/10 bg-[#15181E] px-3 py-2.5 text-sm text-gray-300 outline-none focus:border-red-500/50"
          >
            <option value="All">All statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        {(search || assetFilter !== "All" || statusFilter !== "All") && (
          <button
            onClick={resetFilters}
            className="mt-3 text-xs font-medium text-red-400 transition hover:text-red-300"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex min-h-52 items-center justify-center rounded-xl border border-white/10 bg-[#1B1F27]">
          <div className="flex items-center gap-3 text-sm text-gray-400">
            <Loader2 size={20} className="animate-spin text-red-400" />
            Loading withdrawal requests...
          </div>
        </div>
      )}

      {/* Error */}
      {isError && !isLoading && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6 text-center">
          <AlertTriangle className="mx-auto mb-3 text-red-400" size={25} />

          <p className="text-sm font-medium text-red-300">
            Unable to load withdrawals
          </p>

          <p className="mt-2 text-xs text-gray-400">
            {getErrorMessage(error)}
          </p>

          <button
            onClick={() => refetch()}
            className="mt-4 rounded-lg bg-[#E1161F] px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Try again
          </button>
        </div>
      )}

      {/* Desktop table */}
      {!isLoading && !isError && (
        <>
          <div className="hidden overflow-hidden rounded-xl border border-white/10 bg-[#1B1F27] lg:block">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h2 className="font-semibold text-white">
                Withdrawal requests
              </h2>

              <span className="text-xs text-gray-500">
                {pagination?.total ?? 0} records found
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-[#15181E] text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-medium">Investor</th>
                    <th className="px-5 py-4 font-medium">Asset</th>
                    <th className="px-5 py-4 font-medium">Amount</th>
                    <th className="px-5 py-4 font-medium">Network</th>
                    <th className="px-5 py-4 font-medium">Date</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 text-right font-medium">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {withdrawals.map((withdrawal) => (
                    <tr
                      key={withdrawal.id}
                      className="transition hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-white">
                          {withdrawal.user}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {withdrawal.email}
                        </p>

                        <p className="mt-1 text-[11px] text-gray-600">
                          {withdrawal.withdrawalId}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${assetStyles[withdrawal.asset]}`}
                        >
                          {withdrawal.asset}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-white">
                          {formatAmount(
                            withdrawal.amount,
                            withdrawal.asset
                          )}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {formatUSD(withdrawal.amountUSD)}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-400">
                        {withdrawal.network}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-400">
                        {formatDate(withdrawal.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={withdrawal.status} />
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => openReview(withdrawal.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-gray-300 transition hover:border-red-500/40 hover:text-white"
                        >
                          <Eye size={14} />
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}

                  {withdrawals.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-12 text-center text-sm text-gray-500"
                      >
                        No withdrawal requests match your filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 lg:hidden">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-white">
                Withdrawal requests
              </h2>

              <span className="text-xs text-gray-500">
                {pagination?.total ?? 0} records
              </span>
            </div>

            {withdrawals.length > 0 ? (
              withdrawals.map((withdrawal) => (
                <div
                  key={withdrawal.id}
                  className="rounded-xl border border-white/10 bg-[#1B1F27] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {withdrawal.user}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {withdrawal.withdrawalId}
                      </p>
                    </div>

                    <StatusBadge status={withdrawal.status} />
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div>
                      <span
                        className={`rounded-md border px-2 py-1 text-xs font-semibold ${assetStyles[withdrawal.asset]}`}
                      >
                        {withdrawal.asset}
                      </span>

                      <p className="mt-2 text-sm font-semibold text-white">
                        {formatAmount(
                          withdrawal.amount,
                          withdrawal.asset
                        )}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {formatUSD(withdrawal.amountUSD)}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-gray-400">
                        {withdrawal.network}
                      </p>

                      <p className="mt-2 text-xs text-gray-500">
                        {formatDate(withdrawal.createdAt)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => openReview(withdrawal.id)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 py-2.5 text-sm font-medium text-gray-300 transition hover:border-red-500/40 hover:text-white"
                  >
                    <Eye size={15} />
                    Review withdrawal
                  </button>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-white/10 bg-[#1B1F27] px-4 py-12 text-center text-sm text-gray-500">
                No withdrawal requests match your filters.
              </div>
            )}
          </div>

          {/* Server-side pagination */}
          {(pagination?.total ?? 0) > 0 && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-gray-500">
                Showing{" "}
                {Math.min(
                  (currentPage - 1) * itemsPerPage + 1,
                  pagination?.total ?? 0
                )}{" "}
                to{" "}
                {Math.min(
                  currentPage * itemsPerPage,
                  pagination?.total ?? 0
                )}{" "}
                of {pagination?.total ?? 0} requests
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === 1 || isFetching}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(page - 1, 1))
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-gray-400 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronLeft size={17} />
                </button>

                <span className="px-2 text-sm text-gray-400">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  disabled={
                    currentPage === totalPages || isFetching
                  }
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(page + 1, totalPages)
                    )
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-gray-400 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Withdrawal review modal */}
      {selectedWithdrawalId && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !isProcessingAction
            ) {
              closeReview();
            }
          }}
        >
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-[#1B1F27] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Review withdrawal
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {selectedWithdrawal?.withdrawalId ||
                    selectedWithdrawalId}
                </p>
              </div>

              <button
                disabled={isProcessingAction}
                onClick={closeReview}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-white/5 hover:text-white disabled:opacity-40"
              >
                <X size={19} />
              </button>
            </div>

            <div className="max-h-[75vh] space-y-5 overflow-y-auto p-5 sm:p-6">
              {isDetailLoading && (
                <div className="flex min-h-40 items-center justify-center gap-3 text-sm text-gray-400">
                  <Loader2
                    size={20}
                    className="animate-spin text-red-400"
                  />
                  Loading withdrawal details...
                </div>
              )}

              {isDetailError && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-4">
                  <p className="text-sm text-red-300">
                    Unable to load withdrawal details.
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {getErrorMessage(detailError)}
                  </p>
                </div>
              )}

              {selectedWithdrawal && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-gray-500">
                        Request status
                      </p>

                      <div className="mt-2">
                        <StatusBadge status={selectedWithdrawal.status} />
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        Request date
                      </p>

                      <p className="mt-1 text-sm text-gray-300">
                        {formatDate(selectedWithdrawal.createdAt)}
                      </p>
                    </div>
                  </div>

                  {/* Amount breakdown */}
                  <div className="rounded-xl border border-white/10 bg-[#15181E] p-4">
                    <p className="text-xs text-gray-500">
                      Gross withdrawal amount
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-white">
                      {formatAmount(
                        selectedWithdrawal.amount,
                        selectedWithdrawal.asset
                      )}
                    </p>

                    <p className="mt-1 text-sm text-gray-400">
                      {formatUSD(selectedWithdrawal.amountUSD)} estimated value
                    </p>

                    <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
                      <AmountRow
                        label="Withdrawal fee"
                        amount={selectedWithdrawal.feeAmount}
                        usdAmount={selectedWithdrawal.feeAmountUSD}
                        asset={selectedWithdrawal.asset}
                      />

                      <AmountRow
                        label="Net amount to send"
                        amount={selectedWithdrawal.netAmount}
                        usdAmount={selectedWithdrawal.netAmountUSD}
                        asset={selectedWithdrawal.asset}
                        strong
                      />
                    </div>
                  </div>

                  {/* Investor information */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <DetailItem
                      label="Investor"
                      value={selectedWithdrawal.user}
                    />

                    <DetailItem
                      label="Email"
                      value={selectedWithdrawal.email}
                    />

                    <DetailItem
                      label="Cryptocurrency"
                      value={selectedWithdrawal.asset}
                    />

                    <DetailItem
                      label="Network"
                      value={selectedWithdrawal.network}
                    />
                  </div>

                  {/* Destination address */}
                  <div>
                    <p className="mb-2 text-xs font-medium text-gray-400">
                      Destination wallet address
                    </p>

                    <div className="flex items-start gap-2 rounded-lg border border-white/10 bg-[#15181E] p-3">
                      <p className="min-w-0 flex-1 break-all text-xs leading-5 text-gray-300">
                        {selectedWithdrawal.destinationAddress}
                      </p>

                      <button
                        onClick={() =>
                          copyText(
                            selectedWithdrawal.destinationAddress
                          )
                        }
                        className="shrink-0 rounded-md p-2 text-gray-400 transition hover:bg-white/5 hover:text-white"
                        title="Copy wallet address"
                      >
                        <Copy size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Existing transaction hash */}
                  {selectedWithdrawal.txHash && (
                    <div>
                      <p className="mb-2 text-xs font-medium text-gray-400">
                        Blockchain transaction hash
                      </p>

                      <div className="flex items-start gap-2 rounded-lg border border-white/10 bg-[#15181E] p-3">
                        <p className="min-w-0 flex-1 break-all text-xs leading-5 text-gray-300">
                          {selectedWithdrawal.txHash}
                        </p>

                        <button
                          onClick={() =>
                            copyText(selectedWithdrawal.txHash!)
                          }
                          className="shrink-0 rounded-md p-2 text-gray-400 transition hover:bg-white/5 hover:text-white"
                          title="Copy transaction hash"
                        >
                          <Copy size={15} />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Processing guidance */}
                  {selectedWithdrawal.status === "pending" && (
                    <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                      <div className="flex items-start gap-2">
                        <AlertTriangle
                          size={16}
                          className="mt-0.5 shrink-0 text-amber-400"
                        />

                        <p className="text-xs leading-5 text-gray-400">
                          Verify the investor, destination address, network,
                          and amount before starting the transfer process.
                          Starting processing does not send cryptocurrency.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Transaction hash entry */}
                  {selectedWithdrawal.status === "processing" && (
                    <div className="space-y-3">
                      <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-3">
                        <p className="text-xs leading-5 text-gray-400">
                          After manually sending{" "}
                          <strong className="text-white">
                            {formatAmount(
                              selectedWithdrawal.netAmount,
                              selectedWithdrawal.asset
                            )}
                          </strong>{" "}
                          to the destination address, enter the blockchain
                          transaction hash below to complete this withdrawal.
                        </p>
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-medium text-gray-400">
                          Blockchain transaction hash
                        </label>

                        <input
                          type="text"
                          value={txHash}
                          onChange={(event) => {
                            setTxHash(event.target.value);
                            setActionError("");
                          }}
                          placeholder="Enter transaction hash..."
                          className="w-full rounded-lg border border-white/10 bg-[#15181E] p-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-red-500/50"
                        />
                      </div>
                    </div>
                  )}

                  {/* Rejection/failure reason */}
                  {(selectedWithdrawal.status === "pending" ||
                    selectedWithdrawal.status === "processing") && (
                    <div>
                      <label className="mb-2 block text-xs font-medium text-gray-400">
                        {selectedWithdrawal.status === "pending"
                          ? "Rejection reason"
                          : "Failure reason"}
                      </label>

                      <textarea
                        rows={3}
                        value={reason}
                        onChange={(event) => {
                          setReason(event.target.value);
                          setActionError("");
                        }}
                        placeholder={
                          selectedWithdrawal.status === "pending"
                            ? "Enter a reason if rejecting this request..."
                            : "Enter the confirmed reason the transfer failed..."
                        }
                        className="w-full resize-none rounded-lg border border-white/10 bg-[#15181E] p-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-red-500/50"
                      />
                    </div>
                  )}

                  {/* Existing rejection/failure reason */}
                  {selectedWithdrawal.rejectionReason && (
                    <ReasonNotice
                      label="Rejection reason"
                      reason={selectedWithdrawal.rejectionReason}
                    />
                  )}

                  {selectedWithdrawal.failureReason && (
                    <ReasonNotice
                      label="Failure reason"
                      reason={selectedWithdrawal.failureReason}
                    />
                  )}

                  {/* Admin/review information */}
                  {selectedWithdrawal.reviewedAt && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <DetailItem
                        label="Reviewed at"
                        value={formatDate(selectedWithdrawal.reviewedAt)}
                      />

                      <DetailItem
                        label="Reviewed by"
                        value={
                          selectedWithdrawal.reviewedBy?.name || "Admin"
                        }
                      />
                    </div>
                  )}

                  {selectedWithdrawal.completedAt && (
                    <DetailItem
                      label="Completed at"
                      value={formatDate(selectedWithdrawal.completedAt)}
                    />
                  )}

                  {/* Action error */}
                  {actionError && (
                    <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
                      <p className="text-xs leading-5 text-red-300">
                        {actionError}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Modal actions */}
            {selectedWithdrawal && (
              <div className="flex flex-col gap-3 border-t border-white/10 p-5 sm:px-6">
                {selectedWithdrawal.status === "pending" && (
                  <>
                    <button
                      disabled={isProcessingAction}
                      onClick={handleReject}
                      className="flex items-center justify-center gap-2 rounded-lg border border-red-500/30 px-4 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                    >
                      {rejectMutation.isPending ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <XCircle size={16} />
                      )}
                      Reject and refund
                    </button>

                    <button
                      disabled={isProcessingAction}
                      onClick={handleProcess}
                      className="flex items-center justify-center gap-2 rounded-lg bg-[#E1161F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                    >
                      {processMutation.isPending ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <RefreshCw size={16} />
                      )}
                      Start processing
                    </button>
                  </>
                )}

                {selectedWithdrawal.status === "processing" && (
                  <>
                    <button
                      disabled={isProcessingAction}
                      onClick={handleFail}
                      className="flex items-center justify-center gap-2 rounded-lg border border-red-500/30 px-4 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                    >
                      {failMutation.isPending ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <XCircle size={16} />
                      )}
                      Mark failed and refund
                    </button>

                    <button
                      disabled={isProcessingAction}
                      onClick={handleComplete}
                      className="flex items-center justify-center gap-2 rounded-lg bg-[#E1161F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                    >
                      {completeMutation.isPending ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      Complete withdrawal
                    </button>
                  </>
                )}

                {!["pending", "processing"].includes(
                  selectedWithdrawal.status
                ) && (
                  <button
                    onClick={closeReview}
                    className="w-full rounded-lg border border-white/10 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/5"
                  >
                    Close
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  description,
  icon,
  iconColor,
  iconBg,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
  iconColor: string;
  iconBg: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#1B1F27] p-4 sm:p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-400">{title}</p>
          <h3 className="mt-3 text-2xl font-semibold text-white">{value}</h3>
          <p className="mt-2 text-xs text-gray-500">{description}</p>
        </div>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: WithdrawalStatus }) {
  const Icon =
    status === "pending"
      ? Clock
      : status === "processing"
        ? RefreshCw
        : status === "completed"
          ? CheckCircle2
          : XCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyles[status]}`}
    >
      <Icon
        size={12}
        className={status === "processing" ? "animate-spin" : ""}
      />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 break-words text-sm text-gray-200">{value}</p>
    </div>
  );
}

function AmountRow({
  label,
  amount,
  usdAmount,
  asset,
  strong = false,
}: {
  label: string;
  amount: number;
  usdAmount: number;
  asset: CryptoAsset;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p
        className={`text-xs ${
          strong ? "font-semibold text-white" : "text-gray-400"
        }`}
      >
        {label}
      </p>

      <div className="text-right">
        <p
          className={`text-sm ${
            strong ? "font-semibold text-emerald-400" : "text-gray-300"
          }`}
        >
          {formatAmount(amount, asset)}
        </p>

        <p className="mt-0.5 text-xs text-gray-500">
          {formatUSD(usdAmount)}
        </p>
      </div>
    </div>
  );
}

function ReasonNotice({
  label,
  reason,
}: {
  label: string;
  reason: string;
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-[#15181E] p-3">
      <p className="text-xs font-medium text-gray-400">{label}</p>
      <p className="mt-1 text-sm leading-5 text-gray-300">{reason}</p>
    </div>
  );
}
