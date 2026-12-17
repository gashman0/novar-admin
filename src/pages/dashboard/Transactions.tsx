
import { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Search,
  Filter,
  Eye,
  X,
  Copy,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Wallet,
  TrendingUp,
  Gift,
  ArrowLeftRight,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from "lucide-react";

import { useAdminTransactions } from "../../network/user/queries";

import type {
  AdminTransaction,
  AdminTransactionType,
  AdminTransactionStatus,
  CryptoAsset,
  GetAdminTransactionsParams,
} from "../../network/user/types";

// ==========================================
// TYPES
// ==========================================

type Transaction = {
  id: string;
  user: string;
  email: string;
  type: AdminTransactionType;
  asset: CryptoAsset | null;
  amount: number;
  usdValue: number;
  network: string;
  reference: string;
  date: string;
  status: AdminTransactionStatus;
  description: string;
};

// ==========================================
// CONSTANTS
// ==========================================

const typeLabels: Record<AdminTransactionType, string> = {
  deposit: "Deposit",
  withdrawal: "Withdrawal",
  investment: "Investment",
  roi: "ROI Credit",
  principal_return: "Principal Return",
  referral_reward: "Referral Reward",
};

const statusLabels: Record<AdminTransactionStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
  rejected: "Rejected",
};

const assetStyles: Record<CryptoAsset, string> = {
  BTC: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  ETH: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  USDT: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  BNB: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  SOL: "bg-purple-500/10 text-purple-400 border-purple-500/20",
};

const statusStyles: Record<AdminTransactionStatus, string> = {
  pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  processing: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  completed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  failed: "bg-red-500/10 text-red-400 border-red-500/20",
  rejected: "bg-gray-500/10 text-gray-400 border-gray-500/20",
};

const typeStyles: Record<AdminTransactionType, string> = {
  deposit: "text-emerald-400",
  withdrawal: "text-red-400",
  investment: "text-blue-400",
  roi: "text-purple-400",
  principal_return: "text-cyan-400",
  referral_reward: "text-amber-400",
};

// ==========================================
// FORMATTERS
// ==========================================

const formatAmount = (
  amount: number,
  asset: CryptoAsset | null
) =>
  `${amount.toLocaleString("en-US", {
    maximumFractionDigits: 8,
  })} ${asset || ""}`.trim();

const formatUSD = (amount: number) =>
  amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });

const formatDate = (date: string) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// ==========================================
// HELPERS
// ==========================================

function getTypeIcon(type: AdminTransactionType) {
  switch (type) {
    case "deposit":
      return <ArrowDownLeft size={15} />;

    case "withdrawal":
      return <ArrowUpRight size={15} />;

    case "investment":
      return <TrendingUp size={15} />;

    case "roi":
    case "principal_return":
      return <Wallet size={15} />;

    case "referral_reward":
      return <Gift size={15} />;

    default:
      return <Wallet size={15} />;
  }
}

function StatusBadge({
  status,
}: {
  status: AdminTransactionStatus;
}) {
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
      {statusLabels[status]}
    </span>
  );
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function Transactions() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [assetFilter, setAssetFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);

  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;

  // ==========================================
  // API QUERY PARAMETERS
  // ==========================================

  const queryParams = useMemo<GetAdminTransactionsParams>(
    () => ({
      page: currentPage,
      limit: itemsPerPage,
      search: search.trim() || undefined,
      type: typeFilter as GetAdminTransactionsParams["type"],
      asset: assetFilter as GetAdminTransactionsParams["asset"],
      status: statusFilter as GetAdminTransactionsParams["status"],
    }),
    [
      currentPage,
      search,
      typeFilter,
      assetFilter,
      statusFilter,
    ]
  );

  // ==========================================
  // FETCH TRANSACTIONS
  // ==========================================

  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = useAdminTransactions(queryParams);

  // ==========================================
  // FORMAT API DATA
  // ==========================================

  const transactions = useMemo<Transaction[]>(() => {
    return (data?.transactions ?? []).map(
      (item: AdminTransaction) => ({
        id: item.transactionId,
        user: item.user?.name || "Unknown User",
        email: item.user?.email || "No email available",
        type: item.type,
        asset: item.asset,
        amount: item.amount,
        usdValue: item.amountUSD,
        network: item.network || "—",
        reference: item.txHash || item.transactionId,
        date: formatDate(item.createdAt),
        status: item.status,
        description: item.description || "No description available",
      })
    );
  }, [data?.transactions]);

  // ==========================================
  // BACKEND STATISTICS
  // ==========================================

  const statistics = data?.statistics;

  const stats = {
    total: statistics?.totalTransactions ?? 0,
    pending: statistics?.pendingTransactions ?? 0,
    deposits: statistics?.completedDepositsUSD ?? 0,
    withdrawals: statistics?.completedWithdrawalsUSD ?? 0,
    internalCredits:
      statistics?.completedInternalCreditsUSD ?? 0,
  };

  // ==========================================
  // BACKEND PAGINATION
  // ==========================================

  const totalRecords =
    data?.pagination.totalTransactions ?? 0;

  const totalPages = Math.max(
    data?.pagination.totalPages ?? 1,
    1
  );

  const paginatedTransactions = transactions;

  // ==========================================
  // FILTER HANDLERS
  // ==========================================

  const resetFilters = () => {
    setSearch("");
    setTypeFilter("All");
    setAssetFilter("All");
    setStatusFilter("All");
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleTypeChange = (value: string) => {
    setTypeFilter(value);
    setCurrentPage(1);
  };

  const handleAssetChange = (value: string) => {
    setAssetFilter(value);
    setCurrentPage(1);
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  // ==========================================
  // COPY TRANSACTION REFERENCE
  // ==========================================

  const copyText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      window.prompt("Copy this value:", value);
    }
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="space-y-6 pb-10">
      {/* Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-[#E1161F]">
              <ArrowLeftRight size={21} />
            </div>

            <h1 className="text-xl font-semibold text-white sm:text-2xl">
              Transactions
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-400">
            View and monitor all financial activity across AvendCrest.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isFetching && !isLoading && (
            <span className="flex items-center gap-2 text-xs text-gray-500">
              <RefreshCw size={13} className="animate-spin" />
              Updating...
            </span>
          )}

          <button
            onClick={resetFilters}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-300 transition hover:bg-white/5"
          >
            <RefreshCw size={15} />
            Reset filters
          </button>
        </div>
      </div>

      {/* Error state */}
      {isError && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
          <p className="text-sm font-medium text-red-400">
            Unable to load transactions
          </p>

          <p className="mt-1 text-xs text-gray-400">
            {error instanceof Error
              ? error.message
              : "Something went wrong while fetching transactions."}
          </p>

          <button
            onClick={() => refetch()}
            className="mt-3 inline-flex items-center gap-2 text-sm text-red-400 transition hover:text-red-300"
          >
            <RefreshCw size={14} />
            Try again
          </button>
        </div>
      )}

      {/* Initial loading state */}
      {isLoading && (
        <div className="rounded-xl border border-white/10 bg-[#1B1F27] p-10 text-center">
          <RefreshCw
            size={24}
            className="mx-auto animate-spin text-red-400"
          />

          <p className="mt-3 text-sm text-gray-400">
            Loading transactions...
          </p>
        </div>
      )}

      {!isLoading && !isError && (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Transactions"
              value={stats.total.toLocaleString()}
              description="All recorded activities"
              icon={<ArrowLeftRight size={19} />}
              iconColor="text-blue-400"
              iconBg="bg-blue-500/10"
            />

            <StatCard
              title="Pending Transactions"
              value={stats.pending.toLocaleString()}
              description="Awaiting processing or review"
              icon={<Clock size={19} />}
              iconColor="text-amber-400"
              iconBg="bg-amber-500/10"
            />

            <StatCard
              title="Completed Deposits"
              value={formatUSD(stats.deposits)}
              description="Completed deposit value"
              icon={<ArrowDownLeft size={19} />}
              iconColor="text-emerald-400"
              iconBg="bg-emerald-500/10"
            />

            <StatCard
              title="Completed Withdrawals"
              value={formatUSD(stats.withdrawals)}
              description="Completed withdrawal value"
              icon={<ArrowUpRight size={19} />}
              iconColor="text-red-400"
              iconBg="bg-red-500/10"
            />
          </div>

          {/* Internal credits summary */}
          <div className="rounded-xl border border-white/10 bg-[#1B1F27] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-gray-400">
                  Completed internal credits
                </p>

                <p className="mt-2 text-xl font-semibold text-white">
                  {formatUSD(stats.internalCredits)}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  ROI credits, principal returns and referral rewards combined
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
                <Gift size={19} />
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="rounded-xl border border-white/10 bg-[#1B1F27] p-4">
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-gray-300">
              <Filter size={16} />
              Filter transactions
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {/* Search */}
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) =>
                    handleSearchChange(event.target.value)
                  }
                  placeholder="Search user, ID, reference..."
                  className="w-full rounded-lg border border-white/10 bg-[#15181E] py-2.5 pl-10 pr-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-red-500/50"
                />
              </div>

              {/* Type filter */}
              <select
                value={typeFilter}
                onChange={(event) =>
                  handleTypeChange(event.target.value)
                }
                className="w-full rounded-lg border border-white/10 bg-[#15181E] px-3 py-2.5 text-sm text-gray-300 outline-none focus:border-red-500/50"
              >
                <option value="All">All transaction types</option>
                <option value="deposit">Deposits</option>
                <option value="withdrawal">Withdrawals</option>
                <option value="investment">Investments</option>
                <option value="roi">ROI credits</option>
                <option value="principal_return">Principal returns</option>
                <option value="referral_reward">Referral rewards</option>
              </select>

              {/* Asset filter */}
              <select
                value={assetFilter}
                onChange={(event) =>
                  handleAssetChange(event.target.value)
                }
                className="w-full rounded-lg border border-white/10 bg-[#15181E] px-3 py-2.5 text-sm text-gray-300 outline-none focus:border-red-500/50"
              >
                <option value="All">All cryptocurrencies</option>
                <option value="BTC">Bitcoin (BTC)</option>
                <option value="ETH">Ethereum (ETH)</option>
                <option value="USDT">Tether (USDT)</option>
                <option value="BNB">BNB</option>
                <option value="SOL">Solana (SOL)</option>
              </select>

              {/* Status filter */}
              <select
                value={statusFilter}
                onChange={(event) =>
                  handleStatusChange(event.target.value)
                }
                className="w-full rounded-lg border border-white/10 bg-[#15181E] px-3 py-2.5 text-sm text-gray-300 outline-none focus:border-red-500/50"
              >
                <option value="All">All statuses</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-white/10 bg-[#1B1F27] lg:block">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h2 className="font-semibold text-white">
                Transaction history
              </h2>

              <span className="text-xs text-gray-500">
                {totalRecords.toLocaleString()} records found
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-[#15181E] text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-medium">
                      Transaction
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Investor
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Type
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Amount
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Network
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Date
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Status
                    </th>

                    <th className="px-5 py-4 text-right font-medium">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {paginatedTransactions.map((transaction) => (
                    <tr
                      key={transaction.id}
                      className="transition hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-white">
                          {transaction.id}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {transaction.reference}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-white">
                          {transaction.user}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {transaction.email}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 text-sm ${typeStyles[transaction.type]}`}
                        >
                          {getTypeIcon(transaction.type)}
                          {typeLabels[transaction.type]}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-white">
                          {formatAmount(
                            transaction.amount,
                            transaction.asset
                          )}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {formatUSD(transaction.usdValue)}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-400">
                        {transaction.network}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-400">
                        {transaction.date}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={transaction.status} />
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() =>
                            setSelectedTransaction(transaction)
                          }
                          className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-gray-300 transition hover:border-red-500/40 hover:text-white"
                        >
                          <Eye size={14} />
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}

                  {paginatedTransactions.length === 0 && (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-5 py-12 text-center text-sm text-gray-500"
                      >
                        No transactions match your filters.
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
                Transaction history
              </h2>

              <span className="text-xs text-gray-500">
                {totalRecords.toLocaleString()} records
              </span>
            </div>

            {paginatedTransactions.length > 0 ? (
              paginatedTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="rounded-xl border border-white/10 bg-[#1B1F27] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white">
                        {transaction.user}
                      </p>

                      <p className="mt-1 break-all text-xs text-gray-500">
                        {transaction.id}
                      </p>
                    </div>

                    <StatusBadge status={transaction.status} />
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 text-sm ${typeStyles[transaction.type]}`}
                      >
                        {getTypeIcon(transaction.type)}
                        {typeLabels[transaction.type]}
                      </span>

                      <p className="mt-2 text-sm font-semibold text-white">
                        {formatAmount(
                          transaction.amount,
                          transaction.asset
                        )}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {formatUSD(transaction.usdValue)}
                      </p>
                    </div>

                    <div className="text-right">
                      <span
                        className={`rounded-md border px-2 py-1 text-xs font-semibold ${
                          transaction.asset
                            ? assetStyles[transaction.asset]
                            : "border-gray-500/20 bg-gray-500/10 text-gray-400"
                        }`}
                      >
                        {transaction.asset || "N/A"}
                      </span>

                      <p className="mt-2 text-xs text-gray-400">
                        {transaction.network}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {transaction.date}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() =>
                      setSelectedTransaction(transaction)
                    }
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 py-2.5 text-sm font-medium text-gray-300 transition hover:border-red-500/40 hover:text-white"
                  >
                    <Eye size={15} />
                    View transaction details
                  </button>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-white/10 bg-[#1B1F27] px-4 py-12 text-center text-sm text-gray-500">
                No transactions match your filters.
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalRecords > 0 && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-gray-500">
                Showing{" "}
                {(currentPage - 1) * itemsPerPage + 1} to{" "}
                {Math.min(
                  currentPage * itemsPerPage,
                  totalRecords
                )}{" "}
                of {totalRecords.toLocaleString()} transactions
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === 1 || isFetching}
                  onClick={() =>
                    setCurrentPage((page) => page - 1)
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
                    currentPage >= totalPages || isFetching
                  }
                  onClick={() =>
                    setCurrentPage((page) => page + 1)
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

      {/* Transaction details modal */}
      {selectedTransaction && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedTransaction(null);
            }
          }}
        >
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#1B1F27] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Transaction details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {selectedTransaction.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedTransaction(null)}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-white/5 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <div className="max-h-[75vh] space-y-5 overflow-y-auto p-5 sm:p-6">
              {/* Amount */}
              <div className="rounded-xl border border-white/10 bg-[#15181E] p-4">
                <p className="text-xs text-gray-500">
                  Transaction amount
                </p>

                <p className="mt-2 text-2xl font-semibold text-white">
                  {formatAmount(
                    selectedTransaction.amount,
                    selectedTransaction.asset
                  )}
                </p>

                <p className="mt-1 text-sm text-gray-400">
                  {formatUSD(selectedTransaction.usdValue)} estimated value
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <StatusBadge status={selectedTransaction.status} />

                  <span
                    className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                      selectedTransaction.asset
                        ? assetStyles[selectedTransaction.asset]
                        : "border-gray-500/20 bg-gray-500/10 text-gray-400"
                    }`}
                  >
                    {selectedTransaction.asset || "N/A"}
                  </span>
                </div>
              </div>

              {/* Transaction information */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DetailItem
                  label="Investor"
                  value={selectedTransaction.user}
                />

                <DetailItem
                  label="Email"
                  value={selectedTransaction.email}
                />

                <DetailItem
                  label="Transaction type"
                  value={typeLabels[selectedTransaction.type]}
                />

                <DetailItem
                  label="Network"
                  value={selectedTransaction.network}
                />

                <DetailItem
                  label="Date"
                  value={selectedTransaction.date}
                />

                <DetailItem
                  label="Description"
                  value={selectedTransaction.description}
                />
              </div>

              {/* Reference / TXID */}
              <div>
                <p className="mb-2 text-xs font-medium text-gray-400">
                  Transaction reference / TXID
                </p>

                <div className="flex items-start gap-2 rounded-lg border border-white/10 bg-[#15181E] p-3">
                  <p className="min-w-0 flex-1 break-all text-xs leading-5 text-gray-300">
                    {selectedTransaction.reference}
                  </p>

                  <button
                    onClick={() =>
                      copyText(selectedTransaction.reference)
                    }
                    className="shrink-0 rounded-md p-2 text-gray-400 transition hover:bg-white/5 hover:text-white"
                    title="Copy reference"
                  >
                    <Copy size={15} />
                  </button>
                </div>
              </div>

              {/* Pending / processing notice */}
              {(selectedTransaction.status === "pending" ||
                selectedTransaction.status === "processing") && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                  <AlertTriangle
                    size={16}
                    className="mt-0.5 shrink-0 text-amber-400"
                  />

                  <p className="text-xs leading-5 text-gray-400">
                    This transaction is{" "}
                    {statusLabels[
                      selectedTransaction.status
                    ].toLowerCase()}
                    . Check its corresponding deposit or withdrawal
                    record to review or process it. This transaction
                    history page does not approve or send funds.
                  </p>
                </div>
              )}
            </div>

            <div className="border-t border-white/10 p-5 sm:px-6">
              <button
                onClick={() => setSelectedTransaction(null)}
                className="w-full rounded-lg border border-white/10 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/5"
              >
                Close details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// STAT CARD
// ==========================================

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
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-gray-400">{title}</p>

          <h3 className="mt-3 break-words text-xl font-semibold text-white sm:text-2xl">
            {value}
          </h3>

          <p className="mt-2 text-xs text-gray-500">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// DETAIL ITEM
// ==========================================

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

      <p className="mt-1 break-words text-sm text-gray-200">
        {value}
      </p>
    </div>
  );
}
