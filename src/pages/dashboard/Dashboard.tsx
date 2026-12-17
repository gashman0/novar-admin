
import {
  Users,
  ArrowDownToLine,
  ArrowUpFromLine,
  ChartNoAxesCombined,
  Clock3,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  CircleDollarSign,
  Activity,
  ExternalLink,
  RefreshCw,
  Loader2,
} from "lucide-react";

import { Link } from "react-router-dom";
import AdminStatCard from "../../components/ui/StatCard";
import { useDashboard } from "../../network/user/queries";

const formatUSD = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value ?? 0);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const Dashboard = () => {
  const { data, isLoading, isError, refetch, isFetching } = useDashboard();

  // Assumes the query function returns the API response directly.
  const dashboard = data;

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center text-white/60">
        <Loader2 size={25} className="animate-spin text-[#E1161F]" />
        <span className="ml-3 text-sm">Loading dashboard...</span>
      </div>
    );
  }

  if (isError || !dashboard) {
    return (
      <div className="rounded-xl border border-red-400/20 bg-[#1C2028] p-6 text-center">
        <p className="text-sm text-red-400">
          Unable to load dashboard information.
        </p>
        <button
          onClick={() => refetch()}
          className="mt-4 rounded-lg bg-[#E1161F] px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
        >
          Try again
        </button>
      </div>
    );
  }

  const {
    statistics,
    pendingRequests,
    investmentOverview,
    financialSummary,
    recentTransactions,
    recentUsers,
  } = dashboard;

  const stats = [
    {
      title: "Total Users",
      value: statistics.totalUsers.toLocaleString(),
      icon: Users,
      trend: {
        value: statistics.trends.users.value,
        direction: statistics.trends.users.direction,
        label: "vs last month",
      },
    },
    {
      title: "Total Deposits",
      value: formatUSD(statistics.totalDeposits),
      icon: ArrowDownToLine,
      trend: {
        value: statistics.trends.deposits.value,
        direction: statistics.trends.deposits.direction,
        label: "vs last month",
      },
    },
    {
      title: "Total Withdrawals",
      value: formatUSD(statistics.totalWithdrawals),
      icon: ArrowUpFromLine,
      trend: {
        value: statistics.trends.withdrawals.value,
        direction: statistics.trends.withdrawals.direction,
        label: "vs last month",
      },
    },
    {
      title: "Total Invested",
      value: formatUSD(statistics.totalInvested),
      icon: ChartNoAxesCombined,
      trend: {
        value: statistics.trends.investments.value,
        direction: statistics.trends.investments.direction,
        label: "vs last month",
      },
    },
  ];

  const pendingItems = [
    {
      title: "Pending Deposits",
      count: pendingRequests.deposits.count,
      amount: formatUSD(pendingRequests.deposits.amount),
      icon: ArrowDownToLine,
      path: "/admin/deposits",
      color: "text-amber-400",
      background: "bg-amber-400/10",
    },
    {
      title: "Pending Withdrawals",
      count: pendingRequests.withdrawals.count,
      amount: formatUSD(pendingRequests.withdrawals.amount),
      icon: ArrowUpFromLine,
      path: "/admin/withdrawals",
      color: "text-red-400",
      background: "bg-red-400/10",
    },
  ];

  const distribution = investmentOverview.distribution ?? [];

  const distributionColors = [
    "bg-[#E1161F]",
    "bg-red-400",
    "bg-white/30",
    "bg-orange-400",
    "bg-amber-400",
  ];

  return (
    <div className="space-y-7 text-white">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Dashboard Overview
          </h2>
          <p className="mt-2 text-sm text-white/45">
            Monitor your platform's performance and financial activities.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#1C2028] px-3 py-2 text-xs text-white/60">
            <Activity size={15} className="text-emerald-400" />
            Platform overview
          </div>

          <button
            onClick={() => refetch()}
            disabled={isFetching}
            title="Refresh dashboard"
            className="rounded-lg border border-white/10 bg-[#1C2028] p-2.5 text-white/60 transition hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isFetching ? "animate-spin" : ""}
            />
          </button>
        </div>
      </div>

      {/* Main statistics */}
      <section>
        <div className="mb-4">
          <h3 className="text-base font-semibold">Platform Statistics</h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <AdminStatCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              trend={stat.trend}
            />
          ))}
        </div>
      </section>

      {/* Pending requests */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold">
            Requires Your Attention
          </h3>

          <span className="flex items-center gap-1 text-xs text-amber-400">
            <Clock3 size={14} />
            Pending requests
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {pendingItems.map((request) => {
            const Icon = request.icon;

            return (
              <div
                key={request.title}
                className="rounded-xl border border-white/10 bg-[#1C2028] p-5 transition hover:border-white/20"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${request.background} ${request.color}`}
                    >
                      <Icon size={21} />
                    </div>

                    <div>
                      <p className="text-sm font-medium text-white/60">
                        {request.title}
                      </p>
                      <h4 className="mt-1 text-2xl font-bold">
                        {request.count.toLocaleString()}
                      </h4>
                    </div>
                  </div>

                  {request.count > 0 && (
                    <span className="rounded-full bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-400">
                      Action needed
                    </span>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <div>
                    <p className="text-xs text-white/40">
                      Total pending amount
                    </p>
                    <p className="mt-1 text-lg font-semibold">
                      {request.amount}
                    </p>
                  </div>

                  <Link
                    to={request.path}
                    className="flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#E1161F]"
                  >
                    Review requests
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Financial overview */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Investment summary */}
        <div className="rounded-xl border border-white/10 bg-[#1C2028] p-5 xl:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold">Investment Overview</h3>
              <p className="mt-1 text-xs text-white/40">
                Current platform investment activity
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E1161F]/10 text-[#E1161F]">
              <ChartNoAxesCombined size={20} />
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <p className="text-xs text-white/45">
                Active Investments
              </p>
              <h4 className="mt-2 text-2xl font-bold">
                {investmentOverview.activeInvestmentCount.toLocaleString()}
              </h4>
            </div>

            <div>
              <p className="text-xs text-white/45">Invested Capital</p>
              <h4 className="mt-2 text-2xl font-bold">
                {formatUSD(investmentOverview.investedCapital)}
              </h4>
              <p className="mt-2 text-xs text-white/40">
                Across active plans
              </p>
            </div>

            <div>
              <p className="text-xs text-white/45">ROI Credited</p>
              <h4 className="mt-2 text-2xl font-bold">
                {formatUSD(investmentOverview.roiCredited)}
              </h4>
              <p className="mt-2 text-xs text-white/40">
                Credited to user wallets
              </p>
            </div>
          </div>

          <div className="mt-7 border-t border-white/10 pt-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-medium text-white/60">
                Investment distribution
              </p>
              <span className="text-xs text-white/40">
                By investment plan
              </span>
            </div>

            {distribution.length > 0 ? (
              <>
                <div className="flex h-3 overflow-hidden rounded-full bg-white/5">
                  {distribution.map((item, index) => (
                    <div
                      key={item.plan}
                      title={`${item.plan}: ${item.percentage}%`}
                      className={distributionColors[index % distributionColors.length]}
                      style={{ width: `${item.percentage}%` }}
                    />
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                  {distribution.map((item, index) => (
                    <div
                      key={item.plan}
                      className="flex items-center gap-2 text-xs text-white/50"
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${distributionColors[index % distributionColors.length]}`}
                      />
                      {item.plan} ({item.percentage}%)
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-xs text-white/40">
                No active investment distribution available.
              </p>
            )}
          </div>
        </div>

        {/* Financial summary */}
        <div className="rounded-xl border border-white/10 bg-[#1C2028] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
              <CircleDollarSign size={21} />
            </div>

            <div>
              <h3 className="font-semibold">Financial Summary</h3>
              <p className="mt-1 text-xs text-white/40">
                Platform financial activity
              </p>
            </div>
          </div>

          <div className="mt-7 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-white/50">Total Deposits</p>
              <p className="font-semibold">
                {formatUSD(financialSummary.totalDeposits)}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-white/50">Total Withdrawals</p>
              <p className="font-semibold">
                {formatUSD(financialSummary.totalWithdrawals)}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-white/50">Net Difference</p>
              <p className="font-semibold text-emerald-400">
                {formatUSD(financialSummary.netDifference)}
              </p>
            </div>

            <div className="border-t border-white/10 pt-4">
              <p className="text-xs leading-5 text-white/40">
                Net difference is deposits minus withdrawals. It is not
                necessarily platform profit or available cash.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent transactions */}
      <section className="overflow-hidden rounded-xl border border-white/10 bg-[#1C2028]">
        <div className="flex flex-col gap-3 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-semibold">Recent Transactions</h3>
            <p className="mt-1 text-xs text-white/40">
              Latest financial activities on the platform
            </p>
          </div>

          <Link
            to="/admin/transactions"
            className="flex items-center gap-2 text-xs font-semibold text-[#E1161F] transition hover:text-red-400"
          >
            View all
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead>
              <tr className="border-b border-white/10 text-xs text-white/40">
                <th className="px-5 py-4 font-medium">Transaction</th>
                <th className="px-5 py-4 font-medium">User</th>
                <th className="px-5 py-4 font-medium">Type</th>
                <th className="px-5 py-4 font-medium">Amount</th>
                <th className="px-5 py-4 font-medium">Date</th>
                <th className="px-5 py-4 font-medium">Status</th>
              </tr>
            </thead>

            <tbody>
              {recentTransactions.length > 0 ? (
                recentTransactions.map((transaction) => (
                  <tr
                    key={transaction.id}
                    className="border-b border-white/5 last:border-0 transition hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-4 text-xs font-medium text-white/80">
                      {transaction.id}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium">
                        {transaction.name}
                      </p>
                      <p className="mt-1 text-xs text-white/35">
                        {transaction.email}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-xs text-white/60">
                        {transaction.type}
                      </span>
                      <p className="mt-1 text-[11px] text-white/35">
                        {transaction.asset}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold">
                      {formatUSD(transaction.amount)}
                    </td>

                    <td className="px-5 py-4 text-xs text-white/45">
                      {formatDate(transaction.date)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold ${
                          transaction.status === "Completed"
                            ? "bg-emerald-400/10 text-emerald-400"
                            : transaction.status === "Rejected" ||
                                transaction.status === "Failed"
                              ? "bg-red-400/10 text-red-400"
                              : "bg-amber-400/10 text-amber-400"
                        }`}
                      >
                        {transaction.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-8 text-center text-sm text-white/40"
                  >
                    No recent transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent users */}
      <section className="rounded-xl border border-white/10 bg-[#1C2028]">
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div>
            <h3 className="font-semibold">Recently Registered Users</h3>
            <p className="mt-1 text-xs text-white/40">
              Latest members who joined AvendCrest
            </p>
          </div>

          <Link
            to="/admin/users"
            aria-label="View all users"
            className="rounded-lg p-2 text-white/50 transition hover:bg-white/5 hover:text-white"
          >
            <ExternalLink size={17} />
          </Link>
        </div>

        <div className="divide-y divide-white/5">
          {recentUsers.length > 0 ? (
            recentUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between gap-3 p-4 sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E1161F]/10 text-xs font-bold text-[#E1161F]">
                    {user.initials}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-white/40">
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="hidden shrink-0 text-right sm:block">
                  <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/60">
                    {user.status}
                  </span>
                  <p className="mt-2 text-[11px] text-white/35">
                    {formatDate(user.date)}
                  </p>
                </div>

                <span className="shrink-0 text-xs text-white/50 sm:hidden">
                  {user.status}
                </span>
              </div>
            ))
          ) : (
            <p className="p-5 text-sm text-white/40">
              No registered users found.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
