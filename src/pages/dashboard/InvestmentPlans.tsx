import { useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  Filter,
  Eye,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  Clock,
  Wallet,
  TrendingUp,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Star,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { AxiosError } from "axios";

import {
  useDeleteInvestmentPlan,
  useUpdateInvestmentPlan,
  useUpdateInvestmentPlanStatus,
  useCreateInvestmentPlan,
  useInvestmentPlans,
} from "../../network/user/queries";

import type {
  InvestmentPlan,
  InvestmentPlanStatus,
  CreateInvestmentPlanPayload,
  UpdateInvestmentPlanPayload,
} from "../../network/user/types";

// ==========================================
// TYPES
// ==========================================

type PlanFormData = {
  name: string;
  description: string;
  minInvestment: string;
  maxInvestment: string;
  unlimitedMaxInvestment: boolean;
  dailyRoi: string;
  durationDays: string;
  features: string;
  featured: boolean;
};

const emptyForm: PlanFormData = {
  name: "",
  description: "",
  minInvestment: "",
  maxInvestment: "",
  unlimitedMaxInvestment: false,
  dailyRoi: "",
  durationDays: "",
  features: "",
  featured: false,
};

// ==========================================
// HELPERS
// ==========================================

const formatUSD = (amount: number | null | undefined) =>
  Number(amount ?? 0).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });

  const formatInvestmentMaximum = (
    amount: number | null | undefined
  ) => {
    return amount === null || amount === undefined
      ? "Unlimited"
      : formatUSD(amount);
  };

const formatDate = (date: string) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

const getErrorMessage = (
  error: unknown,
  fallback: string
): string => {
  if (error instanceof AxiosError) {
    return (
      error.response?.data?.message ||
      error.message ||
      fallback
    );
  }

  return fallback;
};

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function InvestmentPlans() {
  // Filters and pagination
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<InvestmentPlanStatus | "All">("All");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 6;

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPlan, setEditingPlan] =
    useState<InvestmentPlan | null>(null);
  const [selectedPlan, setSelectedPlan] =
    useState<InvestmentPlan | null>(null);
  const [planToDelete, setPlanToDelete] =
    useState<InvestmentPlan | null>(null);

  // Form state
  const [form, setForm] = useState<PlanFormData>(emptyForm);
  const [formError, setFormError] = useState("");
  const [actionError, setActionError] = useState("");

  // ==========================================
  // API QUERIES
  // ==========================================

  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = useInvestmentPlans({
    page: currentPage,
    limit: itemsPerPage,
    search: search.trim(),
    status: statusFilter,
  });

  // ==========================================
  // API MUTATIONS
  // ==========================================

  const createMutation = useCreateInvestmentPlan();
  const updateMutation = useUpdateInvestmentPlan();
  const statusMutation = useUpdateInvestmentPlanStatus();
  const deleteMutation = useDeleteInvestmentPlan();

  const isSubmitting =
    createMutation.isPending || updateMutation.isPending;

  // ==========================================
  // SERVER DATA
  // ==========================================

  const plans = data?.plans ?? [];
  const statistics = data?.statistics;

  const pagination = data?.pagination;

  const totalPlans = pagination?.totalPlans ?? 0;
  const totalPages = Math.max(pagination?.totalPages ?? 0, 1);

  const firstItem =
    totalPlans === 0
      ? 0
      : (currentPage - 1) * itemsPerPage + 1;

  const lastItem = Math.min(
    currentPage * itemsPerPage,
    totalPlans
  );

  // ==========================================
  // FILTER HANDLERS
  // ==========================================

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setCurrentPage(1);
  };

  // ==========================================
  // FORM HANDLERS
  // ==========================================

  const updateForm = (
    field: keyof PlanFormData,
    value: string | boolean
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const openCreateModal = () => {
    setEditingPlan(null);
    setForm(emptyForm);
    setFormError("");
    setActionError("");
    setIsFormOpen(true);
  };

  const openEditModal = (plan: InvestmentPlan) => {
    setEditingPlan(plan);

    setForm({
      name: plan.name,
      description: plan.description,
      minInvestment: String(plan.minInvestment),
      maxInvestment:
        plan.maxInvestment === null
          ? ""
          : String(plan.maxInvestment),
      unlimitedMaxInvestment: plan.maxInvestment === null,
      dailyRoi: String(plan.dailyRoi),
      durationDays: String(plan.durationDays),
      features: plan.features.join("\n"),
      featured: plan.featured,
    });

    setFormError("");
    setActionError("");
    setSelectedPlan(null);
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (isSubmitting) return;

    setIsFormOpen(false);
    setEditingPlan(null);
    setForm(emptyForm);
    setFormError("");
  };

  const validateForm = (): CreateInvestmentPlanPayload | null => {
    const name = form.name.trim();
    const description = form.description.trim();

    const minInvestment = Number(form.minInvestment);

    const maxInvestment = form.unlimitedMaxInvestment
      ? null
      : Number(form.maxInvestment);

    const dailyRoi = Number(form.dailyRoi);
    const durationDays = Number(form.durationDays);

    const features = form.features
      .split("\n")
      .map((feature) => feature.trim())
      .filter(Boolean);

    if (!name) {
      setFormError("Please enter a plan name.");
      return null;
    }

    if (!description) {
      setFormError("Please enter a plan description.");
      return null;
    }

    if (
      !Number.isFinite(minInvestment) ||
      minInvestment < 0
    ) {
      setFormError("Enter a valid minimum investment.");
      return null;
    }

    if (
      !form.unlimitedMaxInvestment &&
      (
        !Number.isFinite(maxInvestment) ||
        maxInvestment === null ||
        maxInvestment < minInvestment
      )
    ) {
      setFormError(
        "Maximum investment cannot be lower than minimum investment."
      );
      return null;
    }

    if (!Number.isFinite(dailyRoi) || dailyRoi < 0) {
      setFormError("Enter a valid daily ROI percentage.");
      return null;
    }

    if (
      !Number.isInteger(durationDays) ||
      durationDays < 1
    ) {
      setFormError(
        "Duration must be a positive whole number of days."
      );
      return null;
    }

    return {
      name,
      description,
      minInvestment,
      maxInvestment,
      dailyRoi,
      durationDays,
      features,
      featured: form.featured,
    };
  };

  const handleSubmitPlan = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setFormError("");
    setActionError("");

    const payload = validateForm();

    if (!payload) return;

    try {
      if (editingPlan) {
        const updatePayload: UpdateInvestmentPlanPayload =
          payload;

        await updateMutation.mutateAsync({
          planId: editingPlan.id,
          payload: updatePayload,
        });
      } else {
        await createMutation.mutateAsync(payload);
      }

      closeFormModal();
      setCurrentPage(1);
      setSearch("");
      setStatusFilter("All");
    } catch (error) {
      setFormError(
        getErrorMessage(
          error,
          editingPlan
            ? "Failed to update investment plan."
            : "Failed to create investment plan."
        )
      );
    }
  };

  // ==========================================
  // PLAN ACTIONS
  // ==========================================

  const handleToggleStatus = async (plan: InvestmentPlan) => {
    setActionError("");

    const newStatus: InvestmentPlanStatus =
      plan.status === "active" ? "inactive" : "active";

    try {
      await statusMutation.mutateAsync({
        planId: plan.id,
        payload: {
          status: newStatus,
        },
      });

      if (selectedPlan?.id === plan.id) {
        setSelectedPlan({
          ...selectedPlan,
          status: newStatus,
        });
      }
    } catch (error) {
      setActionError(
        getErrorMessage(
          error,
          "Failed to update investment plan status."
        )
      );
    }
  };

  const handleDeletePlan = async () => {
    if (!planToDelete) return;

    setActionError("");

    try {
      await deleteMutation.mutateAsync({
        planId: planToDelete.id,
      });

      setPlanToDelete(null);

      if (selectedPlan?.id === planToDelete.id) {
        setSelectedPlan(null);
      }

      // Avoid leaving the user on an empty page after deletion.
      if (plans.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      }
    } catch (error) {
      setActionError(
        getErrorMessage(
          error,
          "Failed to delete investment plan."
        )
      );
    }
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="space-y-6 pb-10">
      {/* PAGE HEADING */}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-[#E1161F]">
              <TrendingUp size={21} />
            </div>

            <h1 className="text-xl font-semibold text-white sm:text-2xl">
              Investment Plans
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-400">
            Create, manage, and monitor the investment plans
            available to investors.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E1161F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          <Plus size={17} />
          Create new plan
        </button>
      </div>

      {/* ACTION ERROR */}

      {actionError && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
          <div className="flex items-start gap-2">
            <AlertTriangle
              size={17}
              className="mt-0.5 shrink-0 text-red-400"
            />

            <p className="text-sm text-red-400">
              {actionError}
            </p>
          </div>

          <button
            onClick={() => setActionError("")}
            className="text-gray-400 hover:text-white"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Plans"
          value={statistics?.totalPlans ?? 0}
          description="All configured investment plans"
          icon={<Wallet size={19} />}
          iconColor="text-blue-400"
          iconBg="bg-blue-500/10"
        />

        <StatCard
          title="Active Plans"
          value={statistics?.activePlans ?? 0}
          description="Plans available to investors"
          icon={<CheckCircle2 size={19} />}
          iconColor="text-emerald-400"
          iconBg="bg-emerald-500/10"
        />

        <StatCard
          title="Inactive Plans"
          value={statistics?.inactivePlans ?? 0}
          description="Plans unavailable to investors"
          icon={<Clock size={19} />}
          iconColor="text-amber-400"
          iconBg="bg-amber-500/10"
        />

        <StatCard
          title="Featured Plans"
          value={statistics?.featuredPlans ?? 0}
          description="Plans highlighted to investors"
          icon={<Star size={19} />}
          iconColor="text-purple-400"
          iconBg="bg-purple-500/10"
        />
      </div>

      {/* FILTERS */}

      <div className="rounded-xl border border-white/10 bg-[#1B1F27] p-4">
        <div className="mb-4 flex items-center gap-2 text-sm font-medium text-gray-300">
          <Filter size={16} />
          Find investment plans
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
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by plan name, description or ID..."
              className="w-full rounded-lg border border-white/10 bg-[#15181E] py-2.5 pl-10 pr-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-red-500/50"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(
                event.target.value as InvestmentPlanStatus | "All"
              );
              setCurrentPage(1);
            }}
            className="w-full rounded-lg border border-white/10 bg-[#15181E] px-3 py-2.5 text-sm text-gray-300 outline-none focus:border-red-500/50"
          >
            <option value="All">All plan statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {(search || statusFilter !== "All") && (
          <button
            onClick={resetFilters}
            className="mt-3 inline-flex items-center gap-2 text-xs text-gray-400 transition hover:text-white"
          >
            <RefreshCw size={13} />
            Clear filters
          </button>
        )}
      </div>

      {/* LOADING STATE */}

      {isLoading && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-[#1B1F27] px-4 py-16">
          <RefreshCw
            size={25}
            className="animate-spin text-[#E1161F]"
          />

          <p className="mt-4 text-sm text-gray-400">
            Loading investment plans...
          </p>
        </div>
      )}

      {/* ERROR STATE */}

      {isError && !isLoading && (
        <div className="rounded-xl border border-red-500/20 bg-[#1B1F27] px-5 py-12 text-center">
          <AlertTriangle
            size={30}
            className="mx-auto text-red-400"
          />

          <h3 className="mt-4 font-semibold text-white">
            Unable to load investment plans
          </h3>

          <p className="mt-2 text-sm text-gray-400">
            {getErrorMessage(
              error,
              "Something went wrong while fetching investment plans."
            )}
          </p>

          <button
            onClick={() => refetch()}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#E1161F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      )}

      {/* PLAN LIST */}

      {!isLoading && !isError && (
        <>
          {/* DESKTOP TABLE */}

          <div className="hidden overflow-hidden rounded-xl border border-white/10 bg-[#1B1F27] lg:block">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h2 className="font-semibold text-white">
                Available plans
              </h2>

              <div className="flex items-center gap-3">
                {isFetching && (
                  <RefreshCw
                    size={14}
                    className="animate-spin text-gray-500"
                  />
                )}

                <span className="text-xs text-gray-500">
                  {totalPlans} plans found
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-[#15181E] text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-medium">
                      Plan
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Investment range
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Daily ROI
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Duration
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Features
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Status
                    </th>

                    <th className="px-5 py-4 text-right font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {plans.map((plan) => (
                    <tr
                      key={plan.id}
                      className="transition hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-white">
                            {plan.name}
                          </p>

                          {plan.featured && (
                            <Star
                              size={13}
                              className="fill-yellow-400 text-yellow-400"
                            />
                          )}
                        </div>

                        <p className="mt-1 max-w-[190px] truncate text-xs text-gray-500">
                          {plan.description}
                        </p>

                        <p className="mt-1 text-[10px] text-gray-600">
                          ID: {plan.id}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-white">
                          {formatUSD(plan.minInvestment)}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          to {formatInvestmentMaximum(plan.maxInvestment)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-sm font-semibold text-emerald-400">
                          {plan.dailyRoi}%
                        </span>

                        <p className="mt-1 text-xs text-gray-500">
                          Per day
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-300">
                        {plan.durationDays} days
                      </td>

                      <td className="px-5 py-4">
                        <div className="max-w-[180px] space-y-1">
                          {plan.features.length > 0 ? (
                            <>
                              {plan.features.slice(0, 2).map((feature, index) => (
                                <p
                                  key={`${plan.id}-${index}`}
                                  className="truncate text-xs text-gray-400"
                                  title={feature}
                                >
                                  • {feature}
                                </p>
                              ))}

                              {plan.features.length > 2 && (
                                <p className="text-[10px] text-gray-500">
                                  +{plan.features.length - 2} more
                                </p>
                              )}
                            </>
                          ) : (
                            <span className="text-xs text-gray-600">
                              No features
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <PlanStatusBadge status={plan.status} />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedPlan(plan)}
                            title="View plan"
                            className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-blue-500/40 hover:text-blue-400"
                          >
                            <Eye size={15} />
                          </button>

                          <button
                            onClick={() => openEditModal(plan)}
                            title="Edit plan"
                            className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-white/30 hover:text-white"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            onClick={() => handleToggleStatus(plan)}
                            disabled={statusMutation.isPending}
                            title={
                              plan.status === "active"
                                ? "Deactivate plan"
                                : "Activate plan"
                            }
                            className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-emerald-500/40 hover:text-emerald-400 disabled:opacity-40"
                          >
                            {plan.status === "active" ? (
                              <ToggleRight size={17} />
                            ) : (
                              <ToggleLeft size={17} />
                            )}
                          </button>

                          <button
                            onClick={() => setPlanToDelete(plan)}
                            title="Delete plan"
                            className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-red-500/40 hover:text-red-400"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {plans.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-12 text-center text-sm text-gray-500"
                      >
                        No investment plans match your filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* MOBILE PLAN CARDS */}

          <div className="space-y-3 lg:hidden">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-white">
                Available plans
              </h2>

              <span className="text-xs text-gray-500">
                {totalPlans} plans
              </span>
            </div>

            {plans.length > 0 ? (
              plans.map((plan) => (
                <div
                  key={plan.id}
                  className="rounded-xl border border-white/10 bg-[#1B1F27] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-white">
                          {plan.name}
                        </p>

                        {plan.featured && (
                          <Star
                            size={13}
                            className="fill-yellow-400 text-yellow-400"
                          />
                        )}
                      </div>

                      <p className="mt-1 text-xs text-gray-500">
                        ID: {plan.id}
                      </p>
                    </div>

                    <PlanStatusBadge status={plan.status} />
                  </div>

                  <p className="mt-3 text-xs leading-5 text-gray-400">
                    {plan.description}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500">
                        Investment range
                      </p>

                      <p className="mt-1 text-sm font-medium text-white">
                        {formatUSD(plan.minInvestment)}
                      </p>

                      <p className="text-xs text-gray-400">
                        to {formatInvestmentMaximum(plan.maxInvestment)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Daily ROI
                      </p>

                      <p className="mt-1 text-sm font-semibold text-emerald-400">
                        {plan.dailyRoi}%
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Duration
                      </p>

                      <p className="mt-1 text-sm text-gray-300">
                        {plan.durationDays} days
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Features
                      </p>

                      <p className="mt-1 text-sm text-gray-300">
                        {plan.features.length} features
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2 border-t border-white/5 pt-3">
                    <button
                      onClick={() => setSelectedPlan(plan)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/10 py-2.5 text-xs font-medium text-gray-300 transition hover:bg-white/5"
                    >
                      <Eye size={14} />
                      View
                    </button>

                    <button
                      onClick={() => openEditModal(plan)}
                      className="flex items-center justify-center rounded-lg border border-white/10 px-3 text-gray-400 transition hover:text-white"
                      title="Edit plan"
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      onClick={() => handleToggleStatus(plan)}
                      disabled={statusMutation.isPending}
                      className="flex items-center justify-center rounded-lg border border-white/10 px-3 text-gray-400 transition hover:text-emerald-400 disabled:opacity-40"
                      title={
                        plan.status === "active"
                          ? "Deactivate plan"
                          : "Activate plan"
                      }
                    >
                      {plan.status === "active" ? (
                        <ToggleRight size={17} />
                      ) : (
                        <ToggleLeft size={17} />
                      )}
                    </button>

                    <button
                      onClick={() => setPlanToDelete(plan)}
                      className="flex items-center justify-center rounded-lg border border-white/10 px-3 text-red-400 transition hover:bg-red-500/10"
                      title="Delete plan"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-white/10 bg-[#1B1F27] px-4 py-12 text-center text-sm text-gray-500">
                No investment plans match your filters.
              </div>
            )}
          </div>

          {/* PAGINATION */}

          {totalPlans > 0 && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-gray-500">
                Showing {firstItem} to {lastItem} of {totalPlans} plans
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={
                    currentPage <= 1 || isFetching
                  }
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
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
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1)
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

      {/* CREATE / EDIT PLAN MODAL */}

      {isFormOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !isSubmitting
            ) {
              closeFormModal();
            }
          }}
        >
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-[#1B1F27] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  {editingPlan
                    ? "Edit investment plan"
                    : "Create investment plan"}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {editingPlan
                    ? "Update the investment plan configuration."
                    : "Configure a new plan for investors."}
                </p>
              </div>

              <button
                disabled={isSubmitting}
                onClick={closeFormModal}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-white/5 hover:text-white disabled:opacity-40"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmitPlan}>
              <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5 sm:p-6">
                {/* NAME */}

                <div>
                  <label className="mb-2 block text-xs font-medium text-gray-400">
                    Plan name
                  </label>

                  <input
                    required
                    value={form.name}
                    onChange={(event) =>
                      updateForm("name", event.target.value)
                    }
                    placeholder="e.g. Starter"
                    className="w-full rounded-lg border border-white/10 bg-[#15181E] px-3 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-red-500/50"
                  />
                </div>

                {/* DESCRIPTION */}

                <div>
                  <label className="mb-2 block text-xs font-medium text-gray-400">
                    Plan description
                  </label>

                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={(event) =>
                      updateForm("description", event.target.value)
                    }
                    placeholder="Briefly describe this investment plan..."
                    className="w-full resize-none rounded-lg border border-white/10 bg-[#15181E] p-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-red-500/50"
                  />
                </div>


                {/* INVESTMENT VALUES */}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* MINIMUM INVESTMENT */}
                  <div>
                    <label className="mb-2 block text-xs font-medium text-gray-400">
                      Minimum investment (USD)
                    </label>

                    <input
                      required
                      type="number"
                      min="0"
                      step="any"
                      value={form.minInvestment}
                      onChange={(event) =>
                        updateForm("minInvestment", event.target.value)
                      }
                      placeholder="100"
                      className="w-full rounded-lg border border-white/10 bg-[#15181E] px-3 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-red-500/50"
                    />
                  </div>

                  {/* MAXIMUM INVESTMENT */}
                  <div>
                    <label className="mb-2 block text-xs font-medium text-gray-400">
                      Maximum investment (USD)
                    </label>

                    <input
                      required={!form.unlimitedMaxInvestment}
                      type="number"
                      min={form.minInvestment || "0"}
                      step="any"
                      disabled={form.unlimitedMaxInvestment}
                      value={form.maxInvestment}
                      onChange={(event) =>
                        updateForm("maxInvestment", event.target.value)
                      }
                      placeholder="5000"
                      className="w-full rounded-lg border border-white/10 bg-[#15181E] px-3 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-red-500/50 disabled:cursor-not-allowed disabled:opacity-40"
                    />

                    <label className="mt-3 flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={form.unlimitedMaxInvestment}
                        onChange={(event) => {
                          const checked = event.target.checked;

                          setForm((previous) => ({
                            ...previous,
                            unlimitedMaxInvestment: checked,
                            maxInvestment: checked
                              ? ""
                              : previous.maxInvestment,
                          }));
                        }}
                        className="h-4 w-4 accent-[#E1161F]"
                      />

                      <span className="text-xs font-medium text-gray-400">
                        Unlimited maximum investment
                      </span>
                    </label>

                    <p className="mt-1 text-[11px] text-gray-500">
                      {form.unlimitedMaxInvestment
                        ? "Investors can invest any amount above the minimum."
                        : "Set the maximum amount investors can invest."}
                    </p>
                  </div>

                  {/* DAILY ROI */}
                  <div>
                    <label className="mb-2 block text-xs font-medium text-gray-400">
                      Daily ROI (%)
                    </label>

                    <input
                      required
                      type="number"
                      min="0"
                      step="any"
                      value={form.dailyRoi}
                      onChange={(event) =>
                        updateForm("dailyRoi", event.target.value)
                      }
                      placeholder="0.5"
                      className="w-full rounded-lg border border-white/10 bg-[#15181E] px-3 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-red-500/50"
                    />

                    <p className="mt-1 text-[11px] text-gray-500">
                      Enter 0.5 for 0.5% daily ROI.
                    </p>
                  </div>

                  {/* INVESTMENT DURATION */}
                  <div>
                    <label className="mb-2 block text-xs font-medium text-gray-400">
                      Investment duration (days)
                    </label>

                    <input
                      required
                      type="number"
                      min="1"
                      step="1"
                      value={form.durationDays}
                      onChange={(event) =>
                        updateForm("durationDays", event.target.value)
                      }
                      placeholder="30"
                      className="w-full rounded-lg border border-white/10 bg-[#15181E] px-3 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-red-500/50"
                    />
                  </div>
                </div>


                {/* FEATURES */}

                <div>
                  <label className="mb-2 block text-xs font-medium text-gray-400">
                    Plan features
                  </label>

                  <textarea
                    rows={5}
                    value={form.features}
                    onChange={(event) =>
                      updateForm("features", event.target.value)
                    }
                    placeholder={
                      "Daily ROI credits\n30-day investment period\nPrincipal returned at maturity\nDashboard investment tracking"
                    }
                    className="w-full resize-y rounded-lg border border-white/10 bg-[#15181E] p-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-red-500/50"
                  />

                  <p className="mt-1 text-[11px] text-gray-500">
                    Enter one feature per line. These are displayed as
                    benefits of the investment plan.
                  </p>
                </div>

                {/* FEATURED */}

                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-white/10 bg-[#15181E] p-4">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(event) =>
                      updateForm("featured", event.target.checked)
                    }
                    className="mt-0.5 h-4 w-4 accent-[#E1161F]"
                  />

                  <span>
                    <span className="block text-sm font-medium text-white">
                      Featured plan
                    </span>

                    <span className="mt-1 block text-xs text-gray-500">
                      Highlight this plan to investors.
                    </span>
                  </span>

                  <Star
                    size={17}
                    className="ml-auto shrink-0 text-yellow-400"
                  />
                </label>

                {/* FORM ERROR */}

                {formError && (
                  <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-xs leading-5 text-red-400">
                    {formError}
                  </div>
                )}
              </div>

              {/* FORM FOOTER */}

              <div className="flex flex-col-reverse gap-3 border-t border-white/10 p-5 sm:flex-row sm:justify-end sm:px-6">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={closeFormModal}
                  className="rounded-lg border border-white/10 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/5 disabled:opacity-40"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E1161F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw
                        size={15}
                        className="animate-spin"
                      />

                      {editingPlan
                        ? "Saving changes..."
                        : "Creating..."}
                    </>
                  ) : (
                    <>
                      <Plus size={16} />

                      {editingPlan
                        ? "Save changes"
                        : "Create plan"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW PLAN MODAL */}

      {selectedPlan && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedPlan(null);
            }
          }}
        >
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#1B1F27] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Plan details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {selectedPlan.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedPlan(null)}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-white/5 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-semibold text-white">
                      {selectedPlan.name}
                    </h3>

                    {selectedPlan.featured && (
                      <Star
                        size={15}
                        className="fill-yellow-400 text-yellow-400"
                      />
                    )}
                  </div>

                  <p className="mt-2 text-sm leading-6 text-gray-400">
                    {selectedPlan.description ||
                      "No description provided."}
                  </p>
                </div>

                <PlanStatusBadge status={selectedPlan.status} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <DetailCard
                  label="Minimum investment"
                  value={formatUSD(selectedPlan.minInvestment)}
                />

                <DetailCard
                  label="Maximum investment"
                  value={formatInvestmentMaximum(selectedPlan.maxInvestment)}
                />

                <DetailCard
                  label="Daily ROI"
                  value={`${selectedPlan.dailyRoi}%`}
                />

                <DetailCard
                  label="Duration"
                  value={`${selectedPlan.durationDays} days`}
                />
              </div>

              {/* FEATURES */}

              <div>
                <p className="mb-3 text-xs font-medium text-gray-400">
                  Plan features
                </p>

                {selectedPlan.features.length > 0 ? (
                  <div className="space-y-2">
                    {selectedPlan.features.map((feature, index) => (
                      <div
                        key={`${selectedPlan.id}-${index}`}
                        className="flex items-start gap-2"
                      >
                        <CheckCircle2
                          size={15}
                          className="mt-0.5 shrink-0 text-emerald-400"
                        />

                        <p className="text-sm text-gray-300">
                          {feature}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    No features added.
                  </p>
                )}
              </div>

              <DetailRow
                label="Featured"
                value={selectedPlan.featured ? "Yes" : "No"}
              />

              <DetailRow
                label="Created"
                value={formatDate(selectedPlan.createdAt)}
              />

              <DetailRow
                label="Last updated"
                value={formatDate(selectedPlan.updatedAt)}
              />

              <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                <p className="text-xs leading-5 text-gray-400">
                  Changes to a plan affect future investments.
                  Existing investments retain their stored investment
                  terms.
                </p>
              </div>

              {/* DETAIL ACTIONS */}

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => openEditModal(selectedPlan)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#E1161F] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                >
                  <Pencil size={15} />
                  Edit plan
                </button>

                <button
                  onClick={() => handleToggleStatus(selectedPlan)}
                  disabled={statusMutation.isPending}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/5 disabled:opacity-40"
                >
                  {statusMutation.isPending ? (
                    <RefreshCw size={15} className="animate-spin" />
                  ) : selectedPlan.status === "active" ? (
                    <ToggleLeft size={16} />
                  ) : (
                    <ToggleRight size={16} />
                  )}

                  {selectedPlan.status === "active"
                    ? "Deactivate"
                    : "Activate"}
                </button>
              </div>
            </div>

            <div className="border-t border-white/10 p-5">
              <button
                onClick={() => setSelectedPlan(null)}
                className="w-full rounded-lg border border-white/10 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/5"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}

      {planToDelete && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !deleteMutation.isPending
            ) {
              setPlanToDelete(null);
              setActionError("");
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#1B1F27] p-5 shadow-2xl sm:p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
              <Trash2 size={22} />
            </div>

            <h2 className="mt-4 text-lg font-semibold text-white">
              Delete investment plan?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-400">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-white">
                {planToDelete.name}
              </span>
              ?
            </p>

            <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
              <AlertTriangle
                size={15}
                className="mt-0.5 shrink-0 text-amber-400"
              />

              <p className="text-xs leading-5 text-gray-400">
                Plans referenced by existing investments cannot be
                deleted. If this plan has existing investments,
                deactivate it instead.
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                disabled={deleteMutation.isPending}
                onClick={() => {
                  setPlanToDelete(null);
                  setActionError("");
                }}
                className="rounded-lg border border-white/10 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/5 disabled:opacity-40"
              >
                Keep plan
              </button>

              <button
                disabled={deleteMutation.isPending}
                onClick={handleDeletePlan}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E1161F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {deleteMutation.isPending ? (
                  <>
                    <RefreshCw
                      size={15}
                      className="animate-spin"
                    />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={15} />
                    Delete plan
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// REUSABLE COMPONENTS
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

          <h3 className="mt-3 text-2xl font-semibold text-white">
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

function PlanStatusBadge({
  status,
}: {
  status: InvestmentPlanStatus;
}) {
  const isActive = status === "active";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
        isActive
          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
          : "border-gray-500/20 bg-gray-500/10 text-gray-400"
      }`}
    >
      {isActive ? (
        <CheckCircle2 size={12} />
      ) : (
        <Clock size={12} />
      )}

      {isActive ? "Active" : "Inactive"}
    </span>
  );
}

function DetailCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-[#15181E] p-3">
      <p className="text-xs text-gray-500">{label}</p>

      <p className="mt-2 break-words text-sm font-semibold text-white">
        {value}
      </p>
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-t border-white/5 pt-3">
      <span className="text-xs text-gray-500">{label}</span>

      <span className="text-sm text-gray-300">{value}</span>
    </div>
  );
}
