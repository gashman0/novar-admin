
import { useEffect, useState } from "react";
import {
  Users,
  Gift,
  Search,
  Filter,
  Eye,
  X,
  Copy,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  CheckCircle2,
  Clock,
  Wallet,
  UserPlus,
  Link2,
  CircleDollarSign,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";

import {
  useAdminReferrals,
  useAdminReferral,
} from "../../network/user/queries";

import type {
  Referral,
  ReferralStatus,
} from "../../network/user/types";

const ITEMS_PER_PAGE = 6;

const statusStyles: Record<ReferralStatus, string> = {
  pending:
    "bg-amber-500/10 text-amber-400 border-amber-500/20",
  rewarded:
    "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
};

const formatUSD = (amount: number | null | undefined) =>
  (amount ?? 0).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });

const formatUSDT = (amount: number | null | undefined) =>
  `${(amount ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 8,
  })} USDT`;

const formatDate = (date?: string | null) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getErrorMessage = (error: unknown) => {
  if (
    typeof error === "object" &&
    error !== null &&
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

    return (
      response?.data?.message ||
      "Something went wrong. Please try again."
    );
  }

  return "Something went wrong. Please try again.";
};

export default function Referrals() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "All" | ReferralStatus
  >("All");

  const [currentPage, setCurrentPage] = useState(1);

  const [selectedReferralId, setSelectedReferralId] =
    useState<string | null>(null);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useAdminReferrals({
    page: currentPage,
    limit: ITEMS_PER_PAGE,
    search: search.trim(),
    status: statusFilter,
  });

  const {
    data: referralDetailsData,
    isLoading: isDetailsLoading,
    isError: isDetailsError,
    error: detailsError,
    refetch: refetchDetails,
  } = useAdminReferral(selectedReferralId || "");

  const referrals = data?.referrals ?? [];
  const summary = data?.summary;
  const pagination = data?.pagination;

  const selectedReferral = referralDetailsData?.referral;

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setCurrentPage(1);
  };

  const copyText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      window.prompt("Copy this value:", value);
    }
  };

  const closeDetails = () => {
    setSelectedReferralId(null);
  };

  const openDetails = (referral: Referral) => {
    setSelectedReferralId(referral._id);
  };

  const totalPages = Math.max(
    pagination?.totalPages ?? 1,
    1
  );

  const totalRecords = pagination?.total ?? 0;

  const startRecord =
    totalRecords === 0
      ? 0
      : (currentPage - 1) * ITEMS_PER_PAGE + 1;

  const endRecord = Math.min(
    currentPage * ITEMS_PER_PAGE,
    totalRecords
  );

  return (
    <div className="space-y-6 pb-10">
      {/* Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-[#E1161F]">
              <Users size={21} />
            </div>

            <h1 className="text-xl font-semibold text-white sm:text-2xl">
              Referrals
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-400">
            Monitor referral activity, referred investors, and referral rewards.
          </p>
        </div>

        <button
          onClick={() => {
            refetch();
            if (selectedReferralId) {
              refetchDetails();
            }
          }}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={isFetching ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Reward information */}
      <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
        <Gift
          size={19}
          className="mt-0.5 shrink-0 text-emerald-400"
        />

        <div>
          <p className="text-sm font-medium text-emerald-300">
            Fixed referral reward: 80 USDT
          </p>

          <p className="mt-1 text-xs leading-5 text-gray-400">
            A referral qualifies when the referred investor's first
            deposit is approved by an admin. The reward is automatically
            credited to the referrer's wallet.
          </p>
        </div>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="rounded-xl border border-white/10 bg-[#1B1F27] px-4 py-16 text-center">
          <RefreshCw
            size={25}
            className="mx-auto animate-spin text-red-400"
          />
          <p className="mt-3 text-sm text-gray-400">
            Loading referral records...
          </p>
        </div>
      )}

      {/* Error state */}
      {isError && !isLoading && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle
              size={20}
              className="mt-0.5 shrink-0 text-red-400"
            />

            <div className="flex-1">
              <p className="text-sm font-medium text-red-300">
                Unable to load referrals
              </p>

              <p className="mt-1 text-xs leading-5 text-gray-400">
                {getErrorMessage(error)}
              </p>

              <button
                onClick={() => refetch()}
                className="mt-3 inline-flex items-center gap-2 rounded-lg border border-red-500/20 px-3 py-2 text-xs font-medium text-red-300 transition hover:bg-red-500/10"
              >
                <RefreshCw size={13} />
                Try again
              </button>
            </div>
          </div>
        </div>
      )}

      {!isLoading && !isError && (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Referrals"
              value={summary?.totalReferrals ?? 0}
              description="Matching referral records"
              icon={<Users size={19} />}
              iconColor="text-blue-400"
              iconBg="bg-blue-500/10"
            />

            <StatCard
              title="Pending Referrals"
              value={summary?.pendingReferrals ?? 0}
              description="Awaiting first approved deposit"
              icon={<Clock size={19} />}
              iconColor="text-amber-400"
              iconBg="bg-amber-500/10"
            />

            <StatCard
              title="Rewards Credited"
              value={summary?.rewardedReferrals ?? 0}
              description="Successfully rewarded referrals"
              icon={<CheckCircle2 size={19} />}
              iconColor="text-emerald-400"
              iconBg="bg-emerald-500/10"
            />

            <StatCard
              title="Total Rewards Paid"
              value={formatUSDT(summary?.totalRewardsUSDT)}
              description={formatUSD(summary?.totalRewardsUSD) + " USD equivalent"}
              icon={<CircleDollarSign size={19} />}
              iconColor="text-purple-400"
              iconBg="bg-purple-500/10"
            />
          </div>

          {/* Additional reward overview */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-[#1B1F27] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-gray-400">
                    Pending referrals
                  </p>

                  <p className="mt-2 text-xl font-semibold text-white">
                    {summary?.pendingReferrals ?? 0}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Referrals awaiting qualification
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                  <Clock size={19} />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#1B1F27] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-gray-400">
                    Total rewards credited
                  </p>

                  <p className="mt-2 text-xl font-semibold text-white">
                    {formatUSDT(summary?.totalRewardsUSDT)}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {formatUSD(summary?.totalRewardsUSD)} USD equivalent
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                  <Wallet size={19} />
                </div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="rounded-xl border border-white/10 bg-[#1B1F27] p-4">
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-gray-300">
              <Filter size={16} />
              Filter referrals
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name, email, or referral code..."
                  className="w-full rounded-lg border border-white/10 bg-[#15181E] py-2.5 pl-10 pr-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-red-500/50"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value as "All" | ReferralStatus
                  )
                }
                className="w-full rounded-lg border border-white/10 bg-[#15181E] px-3 py-2.5 text-sm text-gray-300 outline-none focus:border-red-500/50"
              >
                <option value="All">All referral statuses</option>
                <option value="pending">Pending</option>
                <option value="rewarded">Rewarded</option>
              </select>
            </div>

            {(search || statusFilter !== "All") && (
              <button
                onClick={resetFilters}
                className="mt-3 text-xs font-medium text-red-400 transition hover:text-red-300"
              >
                Clear filters
              </button>
            )}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-white/10 bg-[#1B1F27] lg:block">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h2 className="font-semibold text-white">
                Referral records
              </h2>

              <span className="text-xs text-gray-500">
                {totalRecords} records found
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-[#15181E] text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-medium">Referrer</th>
                    <th className="px-5 py-4 font-medium">Referred user</th>
                    <th className="px-5 py-4 font-medium">Referral code</th>
                    <th className="px-5 py-4 font-medium">Reward</th>
                    <th className="px-5 py-4 font-medium">Date</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 text-right font-medium">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {referrals.map((referral) => (
                    <tr
                      key={referral._id}
                      className="transition hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-white">
                          {referral.referrer?.name || "Unknown User"}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {referral.referrer?.email || "—"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-white">
                          {referral.referredUser?.name || "Unknown User"}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {referral.referredUser?.email || "—"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-md border border-white/10 bg-[#15181E] px-2.5 py-1.5 text-xs font-medium text-gray-300">
                          {referral.referralCode}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {referral.status === "rewarded" ? (
                          <>
                            <p className="text-sm font-semibold text-white">
                              {formatUSDT(referral.rewardAmount)}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              {formatUSD(referral.rewardAmountUSD)}
                            </p>
                          </>
                        ) : (
                          <span className="text-sm text-gray-500">
                            Not credited
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-400">
                        {formatDate(referral.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={referral.status} />
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => openDetails(referral)}
                          className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-gray-300 transition hover:border-red-500/40 hover:text-white"
                        >
                          <Eye size={14} />
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}

                  {referrals.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-12 text-center text-sm text-gray-500"
                      >
                        No referral records match your filters.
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
                Referral records
              </h2>

              <span className="text-xs text-gray-500">
                {totalRecords} records
              </span>
            </div>

            {referrals.length > 0 ? (
              referrals.map((referral) => (
                <div
                  key={referral._id}
                  className="rounded-xl border border-white/10 bg-[#1B1F27] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {referral.referrer?.name || "Unknown User"}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Referrer
                      </p>
                    </div>

                    <StatusBadge status={referral.status} />
                  </div>

                  <div className="my-3 flex items-center gap-2 text-gray-500">
                    <div className="h-px flex-1 bg-white/10" />
                    <UserPlus size={15} />
                    <div className="h-px flex-1 bg-white/10" />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-white">
                      {referral.referredUser?.name || "Unknown User"}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {referral.referredUser?.email || "—"}
                    </p>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/5 pt-3">
                    <div>
                      <p className="text-xs text-gray-500">
                        Referral reward
                      </p>

                      <p className="mt-1 text-sm font-semibold text-emerald-400">
                        {referral.status === "rewarded"
                          ? formatUSDT(referral.rewardAmount)
                          : "Not credited"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Referral code
                      </p>

                      <p className="mt-1 text-sm font-medium text-gray-300">
                        {referral.referralCode}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => openDetails(referral)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 py-2.5 text-sm font-medium text-gray-300 transition hover:border-red-500/40 hover:text-white"
                  >
                    <Eye size={15} />
                    View referral details
                  </button>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-white/10 bg-[#1B1F27] px-4 py-12 text-center text-sm text-gray-500">
                No referral records match your filters.
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalRecords > 0 && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-gray-500">
                Showing {startRecord} to {endRecord} of {totalRecords} referrals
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
                  disabled={currentPage >= totalPages || isFetching}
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

      {/* Referral details modal */}
      {selectedReferralId && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDetails();
            }
          }}
        >
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#1B1F27] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Referral details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {selectedReferralId}
                </p>
              </div>

              <button
                onClick={closeDetails}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-white/5 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <div className="max-h-[75vh] space-y-5 overflow-y-auto p-5 sm:p-6">
              {isDetailsLoading && (
                <div className="py-12 text-center">
                  <RefreshCw
                    size={24}
                    className="mx-auto animate-spin text-red-400"
                  />
                  <p className="mt-3 text-sm text-gray-400">
                    Loading referral details...
                  </p>
                </div>
              )}

              {isDetailsError && !isDetailsLoading && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                  <p className="text-sm font-medium text-red-300">
                    Unable to load referral details
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {getErrorMessage(detailsError)}
                  </p>

                  <button
                    onClick={() => refetchDetails()}
                    className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-red-300 hover:text-red-200"
                  >
                    <RefreshCw size={13} />
                    Try again
                  </button>
                </div>
              )}

              {!isDetailsLoading &&
                !isDetailsError &&
                selectedReferral && (
                  <>
                    {/* Reward summary */}
                    <div className="rounded-xl border border-white/10 bg-[#15181E] p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs text-gray-500">
                            Referral reward
                          </p>

                          <p className="mt-2 text-2xl font-semibold text-white">
                            {selectedReferral.status === "rewarded"
                              ? formatUSDT(selectedReferral.rewardAmount)
                              : "Not credited"}
                          </p>

                          {selectedReferral.status === "rewarded" && (
                            <p className="mt-1 text-xs text-gray-400">
                              {formatUSD(selectedReferral.rewardAmountUSD)} USD equivalent
                            </p>
                          )}
                        </div>

                        <StatusBadge status={selectedReferral.status} />
                      </div>
                    </div>

                    {/* Referrer */}
                    <div>
                      <p className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-500">
                        Referring investor
                      </p>

                      <div className="rounded-lg border border-white/10 bg-[#15181E] p-3">
                        <p className="text-sm font-semibold text-white">
                          {selectedReferral.referrer?.name || "Unknown User"}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {selectedReferral.referrer?.email || "—"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-gray-500">
                      <div className="h-px flex-1 bg-white/10" />
                      <UserPlus size={17} />
                      <div className="h-px flex-1 bg-white/10" />
                    </div>

                    {/* Referred investor */}
                    <div>
                      <p className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-500">
                        Referred investor
                      </p>

                      <div className="rounded-lg border border-white/10 bg-[#15181E] p-3">
                        <p className="text-sm font-semibold text-white">
                          {selectedReferral.referredUser?.name || "Unknown User"}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {selectedReferral.referredUser?.email || "—"}
                        </p>
                      </div>
                    </div>

                    {/* Referral code */}
                    <div>
                      <p className="mb-2 text-xs font-medium text-gray-400">
                        Referral code
                      </p>

                      <div className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#15181E] p-3">
                        <div className="flex min-w-0 items-center gap-2">
                          <Link2
                            size={15}
                            className="shrink-0 text-gray-500"
                          />

                          <p className="truncate text-sm font-medium text-gray-300">
                            {selectedReferral.referralCode}
                          </p>
                        </div>

                        <button
                          onClick={() =>
                            copyText(selectedReferral.referralCode)
                          }
                          className="rounded-md p-2 text-gray-400 transition hover:bg-white/5 hover:text-white"
                          title="Copy referral code"
                        >
                          <Copy size={15} />
                        </button>
                      </div>
                    </div>

                    {/* Referral information */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <DetailItem
                        label="Referral date"
                        value={formatDate(selectedReferral.createdAt)}
                      />

                      <DetailItem
                        label="Referral record ID"
                        value={selectedReferral._id}
                      />

                      <DetailItem
                        label="Reward amount"
                        value={
                          selectedReferral.status === "rewarded"
                            ? formatUSDT(selectedReferral.rewardAmount)
                            : "Not credited"
                        }
                      />

                      <DetailItem
                        label="Reward credited date"
                        value={formatDate(selectedReferral.rewardedAt)}
                      />

                      <DetailItem
                        label="Reward asset"
                        value={selectedReferral.rewardAsset || "USDT"}
                      />

                      <DetailItem
                        label="USD equivalent"
                        value={
                          selectedReferral.rewardAmountUSD !== null
                            ? formatUSD(selectedReferral.rewardAmountUSD)
                            : "—"
                        }
                      />
                    </div>

                    {/* Qualifying deposit */}
                    <div>
                      <p className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-500">
                        Qualifying deposit
                      </p>

                      {selectedReferral.qualifyingDeposit ? (
                        <div className="space-y-3 rounded-lg border border-white/10 bg-[#15181E] p-3">
                          <DetailItem
                            label="Deposit ID"
                            value={
                              selectedReferral.qualifyingDeposit.depositId
                            }
                          />

                          <DetailItem
                            label="Deposit amount"
                            value={`${selectedReferral.qualifyingDeposit.amount} ${selectedReferral.qualifyingDeposit.asset}`}
                          />

                          <DetailItem
                            label="Deposit USD value"
                            value={formatUSD(
                              selectedReferral.qualifyingDeposit.amountUSD
                            )}
                          />

                          <DetailItem
                            label="Deposit status"
                            value={selectedReferral.qualifyingDeposit.status}
                          />
                        </div>
                      ) : (
                        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                          <p className="text-xs leading-5 text-gray-400">
                            No qualifying deposit has been recorded yet.
                            The referral is awaiting the referred user's
                            first approved deposit.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Reward transaction */}
                    <div>
                      <p className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-500">
                        Reward transaction
                      </p>

                      {selectedReferral.rewardTransaction ? (
                        <div className="space-y-3 rounded-lg border border-white/10 bg-[#15181E] p-3">
                          <DetailItem
                            label="Transaction ID"
                            value={
                              selectedReferral.rewardTransaction.transactionId
                            }
                          />

                          <DetailItem
                            label="Transaction amount"
                            value={`${selectedReferral.rewardTransaction.amount} ${selectedReferral.rewardTransaction.asset}`}
                          />

                          <DetailItem
                            label="Transaction status"
                            value={selectedReferral.rewardTransaction.status}
                          />

                          <DetailItem
                            label="Completed date"
                            value={formatDate(
                              selectedReferral.rewardTransaction.completedAt
                            )}
                          />
                        </div>
                      ) : (
                        <div className="rounded-lg border border-white/10 bg-[#15181E] p-3">
                          <p className="text-xs text-gray-400">
                            No reward transaction has been recorded.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Qualification information */}
                    <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-3">
                      <div className="flex items-start gap-2">
                        <AlertTriangle
                          size={16}
                          className="mt-0.5 shrink-0 text-blue-400"
                        />

                        <p className="text-xs leading-5 text-gray-400">
                          Referral rewards are automatically credited
                          when the referred investor's first deposit
                          is approved. Pending or rejected deposits
                          do not qualify. This page is read-only and
                          does not manually issue rewards.
                        </p>
                      </div>
                    </div>
                  </>
                )}
            </div>

            <div className="border-t border-white/10 p-5 sm:px-6">
              <button
                onClick={closeDetails}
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

function StatusBadge({
  status,
}: {
  status: ReferralStatus;
}) {
  const Icon =
    status === "pending" ? Clock : CheckCircle2;

  const label =
    status === "pending" ? "Pending" : "Rewarded";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyles[status]}`}
    >
      <Icon size={12} />
      {label}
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
