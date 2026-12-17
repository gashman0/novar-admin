
import { useState } from "react";
import {
  Search,
  Filter,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  TrendingUp,
  Wallet,
  CheckCircle2,
  AlertTriangle,
  ChartNoAxesCombined,
  CircleDollarSign,
} from "lucide-react";

import { useAdminInvestments } from "../../network/user/queries";

import type {
  AdminInvestment,
  AdminInvestmentStatus,
  CryptoAsset,
  GetAdminInvestmentsParams,
} from "../../network/user/types";

const assetStyles: Record<CryptoAsset, string> = {
  BTC: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  ETH: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  USDT: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  BNB: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  SOL: "bg-purple-500/10 text-purple-400 border-purple-500/20",
};

const statusStyles: Record<AdminInvestmentStatus, string> = {
  active: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  completed: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
};

const statusLabels: Record<AdminInvestmentStatus, string> = {
  active: "Active",
  completed: "Completed",
  cancelled: "Cancelled",
};

const formatAmount = (
  amount: number | null | undefined,
  asset: CryptoAsset
) =>
  `${Number(amount ?? 0).toLocaleString("en-US", {
    maximumFractionDigits: 8,
  })} ${asset}`;

const formatUSD = (amount: number | null | undefined) =>
  Number(amount ?? 0).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });

const formatDate = (date: string | Date | null | undefined) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

export default function Investments() {
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState("All");
  const [assetFilter, setAssetFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedInvestment, setSelectedInvestment] =
    useState<AdminInvestment | null>(null);

  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 6;

  const queryParams: GetAdminInvestmentsParams = {
    page: currentPage,
    limit: itemsPerPage,
    search: search.trim() || undefined,
    plan: planFilter,
    asset: assetFilter as GetAdminInvestmentsParams["asset"],
    status: statusFilter as GetAdminInvestmentsParams["status"],
  };

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useAdminInvestments(queryParams);

  const investments = data?.investments ?? [];
  const statistics = data?.statistics;
  const plans = data?.filters?.plans ?? [];
  const pagination = data?.pagination;

  const totalInvestments = pagination?.totalInvestments ?? 0;
  const totalPages = Math.max(pagination?.totalPages ?? 1, 1);

  const resetFilters = () => {
    setSearch("");
    setPlanFilter("All");
    setAssetFilter("All");
    setStatusFilter("All");
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handlePlanChange = (value: string) => {
    setPlanFilter(value);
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

  const getInvestorName = (investment: AdminInvestment) =>
    investment.user?.name || "Unknown User";

  const getInvestorEmail = (investment: AdminInvestment) =>
    investment.user?.email || "No email available";

  const getPlanName = (investment: AdminInvestment) =>
    investment.plan?.name || "Unknown Plan";

  return (
    <div className="space-y-6 pb-10">
      {/* Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-[#E1161F]">
              <ChartNoAxesCombined size={21} />
            </div>

            <h1 className="text-xl font-semibold text-white sm:text-2xl">
              Investments
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-400">
            Monitor investor plans, invested capital, and generated returns.
          </p>
        </div>

        <button
          onClick={resetFilters}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-300 transition hover:bg-white/5"
        >
          <RefreshCw size={15} />
          Reset filters
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Investments"
          value={statistics?.totalInvestments ?? 0}
          description="All investment records"
          icon={<Wallet size={19} />}
          iconColor="text-blue-400"
          iconBg="bg-blue-500/10"
        />

        <StatCard
          title="Active Investments"
          value={statistics?.activeInvestments ?? 0}
          description="Currently running investments"
          icon={<TrendingUp size={19} />}
          iconColor="text-emerald-400"
          iconBg="bg-emerald-500/10"
        />

        <StatCard
          title="Active Invested Capital"
          value={formatUSD(statistics?.activeInvestedUSD ?? 0)}
          description="Principal in active investments"
          icon={<CircleDollarSign size={19} />}
          iconColor="text-amber-400"
          iconBg="bg-amber-500/10"
        />

        <StatCard
          title="ROI Earned"
          value={formatUSD(statistics?.totalRoiEarnedUSD ?? 0)}
          description="Recorded ROI earnings"
          icon={<ChartNoAxesCombined size={19} />}
          iconColor="text-purple-400"
          iconBg="bg-purple-500/10"
        />
      </div>

      {/* Additional overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <OverviewCard
          title="Completed investments"
          value={statistics?.completedInvestments ?? 0}
          description="Investments marked as completed"
          icon={<CheckCircle2 size={19} />}
        />

        <OverviewCard
          title="Cancelled investments"
          value={statistics?.cancelledInvestments ?? 0}
          description="Investments marked as cancelled"
          icon={<X size={19} />}
        />
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-white/10 bg-[#1B1F27] p-4">
        <div className="mb-4 flex items-center gap-2 text-sm font-medium text-gray-300">
          <Filter size={16} />
          Filter investments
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
              placeholder="Search investor, ID, plan..."
              className="w-full rounded-lg border border-white/10 bg-[#15181E] py-2.5 pl-10 pr-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-red-500/50"
            />
          </div>

          {/* Investment plans */}
          <select
            value={planFilter}
            onChange={(event) =>
              handlePlanChange(event.target.value)
            }
            className="w-full rounded-lg border border-white/10 bg-[#15181E] px-3 py-2.5 text-sm text-gray-300 outline-none focus:border-red-500/50"
          >
            <option value="All">All investment plans</option>

            {plans.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.name}
              </option>
            ))}
          </select>

          {/* Asset */}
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

          {/* Status */}
          <select
            value={statusFilter}
            onChange={(event) =>
              handleStatusChange(event.target.value)
            }
            className="w-full rounded-lg border border-white/10 bg-[#15181E] px-3 py-2.5 text-sm text-gray-300 outline-none focus:border-red-500/50"
          >
            <option value="All">All statuses</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="rounded-xl border border-white/10 bg-[#1B1F27] px-4 py-16 text-center">
          <RefreshCw
            size={24}
            className="mx-auto animate-spin text-[#E1161F]"
          />

          <p className="mt-3 text-sm text-gray-400">
            Loading investments...
          </p>
        </div>
      )}

      {/* Error */}
      {isError && !isLoading && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-12 text-center">
          <AlertTriangle
            size={25}
            className="mx-auto text-red-400"
          />

          <p className="mt-3 text-sm font-medium text-white">
            Unable to load investments
          </p>

          <p className="mt-1 text-xs text-gray-400">
            {error instanceof Error
              ? error.message
              : "Something went wrong while retrieving investment records."}
          </p>

          <button
            onClick={() => refetch()}
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 transition hover:bg-white/5"
          >
            <RefreshCw size={14} />
            Try again
          </button>
        </div>
      )}

      {/* Investment records */}
      {!isLoading && !isError && (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-white/10 bg-[#1B1F27] lg:block">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h2 className="font-semibold text-white">
                Investment records
              </h2>

              <div className="flex items-center gap-3">
                {isFetching && (
                  <RefreshCw
                    size={14}
                    className="animate-spin text-gray-500"
                  />
                )}

                <span className="text-xs text-gray-500">
                  {totalInvestments} records found
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left">
                <thead className="bg-[#15181E] text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-medium">Investor</th>
                    <th className="px-5 py-4 font-medium">Plan</th>
                    <th className="px-5 py-4 font-medium">Principal</th>
                    <th className="px-5 py-4 font-medium">ROI Rate</th>
                    <th className="px-5 py-4 font-medium">ROI Earned</th>
                    <th className="px-5 py-4 font-medium">Maturity</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 text-right font-medium">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {investments.map((investment) => (
                    <tr
                      key={investment.id}
                      className="transition hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-white">
                          {getInvestorName(investment)}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {getInvestorEmail(investment)}
                        </p>

                        <p className="mt-1 text-[11px] text-gray-600">
                          {investment.investmentId}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-white">
                          {getPlanName(investment)}
                        </p>

                        <span
                          className={`mt-1 inline-flex rounded-md border px-2 py-1 text-xs font-semibold ${assetStyles[investment.asset]}`}
                        >
                          {investment.asset}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-white">
                          {formatAmount(
                            investment.amount,
                            investment.asset,
                          )}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {formatUSD(investment.amountUSD)}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-300">
                        {investment.roiRate}% / day
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-emerald-400">
                          {formatUSD(investment.roiEarned)}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-400">
                        {formatDate(investment.maturityDate)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={investment.status} />
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() =>
                            setSelectedInvestment(investment)
                          }
                          className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-gray-300 transition hover:border-red-500/40 hover:text-white"
                        >
                          <Eye size={14} />
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}

                  {investments.length === 0 && (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-5 py-12 text-center text-sm text-gray-500"
                      >
                        No investments match your filters.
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
                Investment records
              </h2>

              <span className="text-xs text-gray-500">
                {totalInvestments} records
              </span>
            </div>

            {investments.length > 0 ? (
              investments.map((investment) => (
                <div
                  key={investment.id}
                  className="rounded-xl border border-white/10 bg-[#1B1F27] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {getInvestorName(investment)}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {investment.investmentId}
                      </p>
                    </div>

                    <StatusBadge status={investment.status} />
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-white">
                        {getPlanName(investment)}
                      </p>

                      <span
                        className={`mt-2 inline-flex rounded-md border px-2 py-1 text-xs font-semibold ${assetStyles[investment.asset]}`}
                      >
                        {investment.asset}
                      </span>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        Principal
                      </p>

                      <p className="mt-1 text-sm font-semibold text-white">
                        {formatAmount(
                          investment.amount,
                          investment.asset,
                        )}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {formatUSD(investment.amountUSD)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/5 pt-3">
                    <div>
                      <p className="text-xs text-gray-500">
                        ROI earned
                      </p>

                      <p className="mt-1 text-sm font-medium text-emerald-400">
                        {formatUSD(investment.roiEarned)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Maturity date
                      </p>

                      <p className="mt-1 text-sm text-gray-300">
                        {formatDate(investment.maturityDate)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() =>
                      setSelectedInvestment(investment)
                    }
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 py-2.5 text-sm font-medium text-gray-300 transition hover:border-red-500/40 hover:text-white"
                  >
                    <Eye size={15} />
                    View investment details
                  </button>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-white/10 bg-[#1B1F27] px-4 py-12 text-center text-sm text-gray-500">
                No investments match your filters.
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalInvestments > 0 && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-gray-500">
                Showing{" "}
                {Math.min(
                  (currentPage - 1) * itemsPerPage + 1,
                  totalInvestments,
                )}{" "}
                to{" "}
                {Math.min(
                  currentPage * itemsPerPage,
                  totalInvestments,
                )}{" "}
                of {totalInvestments} investments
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
                    currentPage === totalPages || isFetching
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

      {/* Investment details modal */}
      {selectedInvestment && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedInvestment(null);
            }
          }}
        >
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#1B1F27] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Investment details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {selectedInvestment.investmentId}
                </p>
              </div>

              <button
                onClick={() => setSelectedInvestment(null)}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-white/5 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <div className="max-h-[75vh] space-y-5 overflow-y-auto p-5 sm:p-6">
              <div className="rounded-xl border border-white/10 bg-[#15181E] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-gray-500">
                      Investment plan
                    </p>

                    <p className="mt-1 text-lg font-semibold text-white">
                      {getPlanName(selectedInvestment)}
                    </p>
                  </div>

                  <StatusBadge status={selectedInvestment.status} />
                </div>

                <p className="mt-4 text-xs text-gray-500">
                  Invested principal
                </p>

                <p className="mt-1 text-2xl font-semibold text-white">
                  {formatAmount(
                    selectedInvestment.amount,
                    selectedInvestment.asset,
                  )}
                </p>

                <p className="mt-1 text-sm text-gray-400">
                  {formatUSD(selectedInvestment.amountUSD)} USD value at creation
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DetailItem
                  label="Investor"
                  value={getInvestorName(selectedInvestment)}
                />

                <DetailItem
                  label="Email"
                  value={getInvestorEmail(selectedInvestment)}
                />

                <DetailItem
                  label="Cryptocurrency"
                  value={selectedInvestment.asset}
                />

                <DetailItem
                  label="Daily ROI rate"
                  value={`${selectedInvestment.roiRate}%`}
                />

                <DetailItem
                  label="Duration"
                  value={`${selectedInvestment.durationDays} days`}
                />

                <DetailItem
                  label="Price at investment"
                  value={formatUSD(selectedInvestment.priceUSD)}
                />

                <DetailItem
                  label="Start date"
                  value={formatDate(selectedInvestment.startDate)}
                />

                <DetailItem
                  label="Maturity date"
                  value={formatDate(selectedInvestment.maturityDate)}
                />

                <DetailItem
                  label="Investment ID"
                  value={selectedInvestment.investmentId}
                />

                <DetailItem
                  label="Created at"
                  value={formatDate(selectedInvestment.createdAt)}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                  <p className="text-xs text-gray-400">
                    ROI credited / earned
                  </p>

                  <p className="mt-2 text-lg font-semibold text-emerald-400">
                    {formatUSD(selectedInvestment.roiEarned)}
                  </p>
                </div>

                <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
                  <p className="text-xs text-gray-400">
                    Projected ROI
                  </p>

                  <p className="mt-2 text-lg font-semibold text-blue-400">
                    {formatUSD(selectedInvestment.projectedROI)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                <AlertTriangle
                  size={16}
                  className="mt-0.5 shrink-0 text-amber-400"
                />

                <p className="text-xs leading-5 text-gray-400">
                  Projected ROI is an estimate based on the recorded daily
                  rate and investment duration. ROI earned represents the
                  actual amount recorded on this investment. These figures
                  should not be treated as interchangeable.
                </p>
              </div>
            </div>

            <div className="border-t border-white/10 p-5 sm:px-6">
              <button
                onClick={() => setSelectedInvestment(null)}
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

function OverviewCard({
  title,
  value,
  description,
  icon,
}: {
  title: string;
  value: number;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#1B1F27] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-gray-400">{title}</p>

          <p className="mt-2 text-xl font-semibold text-white">
            {value}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            {description}
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
          {icon}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: AdminInvestmentStatus;
}) {
  const Icon =
    status === "active"
      ? TrendingUp
      : status === "cancelled"
        ? X
        : CheckCircle2;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyles[status]}`}
    >
      <Icon size={12} />
      {statusLabels[status]}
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
      <p className="mt-1 break-words text-sm text-gray-200">
        {value}
      </p>
    </div>
  );
}
