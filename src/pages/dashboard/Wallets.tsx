
import { useMemo, useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  Wallet,
  CheckCircle2,
  XCircle,
  Copy,
  Pencil,
  Trash2,
  X,
  QrCode,
  RefreshCw,
  AlertTriangle,
  Eye,
  ClipboardPaste,
  ChevronDown,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { AxiosError } from "axios";

import {
  useDepositWallets,
  useCreateDepositWallet,
  useUpdateDepositWallet,
  useUpdateDepositWalletStatus,
  useDeleteDepositWallet,
} from "../../network/user/queries";

import type {
  DepositWallet,
  DepositWalletAsset,
  DepositWalletNetwork,
  CreateDepositWalletPayload,
} from "../../network/user/types";

// ==========================================
// TYPES AND CONSTANTS
// ==========================================

type WalletFormData = {
  asset: DepositWalletAsset;
  network: DepositWalletNetwork;
  address: string;
  label: string;
};

const emptyForm: WalletFormData = {
  asset: "BTC",
  network: "bitcoin",
  address: "",
  label: "",
};

const assets: DepositWalletAsset[] = [
  "BTC",
  "ETH",
  "SOL",
  "BNB",
  "USDT",
];

const networks: { value: DepositWalletNetwork; label: string }[] = [
  { value: "bitcoin", label: "Bitcoin" },
  { value: "ethereum", label: "Ethereum" },
  { value: "solana", label: "Solana" },
  { value: "bep20", label: "BNB Smart Chain (BEP20)" },
  { value: "trc20", label: "Tron (TRC20)" },
  { value: "erc20", label: "Ethereum (ERC20)" },
];

const networkLabel = (network: DepositWalletNetwork) =>
  networks.find((item) => item.value === network)?.label ?? network;

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof AxiosError) {
    return error.response?.data?.message || error.message || fallback;
  }

  return fallback;
};

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function Wallets() {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useDepositWallets();

  const createMutation = useCreateDepositWallet();
  const updateMutation = useUpdateDepositWallet();
  const statusMutation = useUpdateDepositWalletStatus();
  const deleteMutation = useDeleteDepositWallet();

  const wallets: DepositWallet[] = data?.wallets ?? [];

  // Search and filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "All" | "Active" | "Inactive"
  >("All");

  // Modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingWallet, setEditingWallet] =
    useState<DepositWallet | null>(null);
  const [selectedWallet, setSelectedWallet] =
    useState<DepositWallet | null>(null);
  const [walletToDelete, setWalletToDelete] =
    useState<DepositWallet | null>(null);

  // Form state
  const [form, setForm] = useState<WalletFormData>(emptyForm);
  const [formError, setFormError] = useState("");
  const [actionError, setActionError] = useState("");
  const [copiedId, setCopiedId] = useState("");

  const isSaving = createMutation.isPending || updateMutation.isPending;

  const handlePasteAddress = async () => {
    try {
      if (!navigator.clipboard || !window.isSecureContext) {
        throw new Error("Clipboard access is unavailable in this browser context.");
      }

      const clipboardText = await navigator.clipboard.readText();

      if (!clipboardText.trim()) {
        setFormError("Your clipboard is empty. Copy a wallet address first.");
        return;
      }

      setForm((previous) => ({
        ...previous,
        address: clipboardText.trim(),
      }));

      setFormError("");
    } catch (error) {
      console.error("Clipboard paste error:", error);

      setFormError(
        "Clipboard access was blocked. Allow clipboard permission for localhost:5175 in Chrome site settings, then try again."
      );
    }
  };

  const filteredWallets = useMemo(() => {
    return wallets.filter((wallet) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        wallet.asset.toLowerCase().includes(searchValue) ||
        wallet.network.toLowerCase().includes(searchValue) ||
        wallet.address.toLowerCase().includes(searchValue) ||
        wallet.label.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && wallet.isActive) ||
        (statusFilter === "Inactive" && !wallet.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [wallets, search, statusFilter]);

  const activeCount = wallets.filter((wallet) => wallet.isActive).length;
  const inactiveCount = wallets.length - activeCount;

  // ==========================================
  // FORM HANDLERS
  // ==========================================

  const openCreateModal = () => {
    setEditingWallet(null);
    setForm(emptyForm);
    setFormError("");
    setActionError("");
    setIsFormOpen(true);
  };

  const openEditModal = (wallet: DepositWallet) => {
    setEditingWallet(wallet);
    setForm({
      asset: wallet.asset,
      network: wallet.network,
      address: wallet.address,
      label: wallet.label ?? "",
    });
    setFormError("");
    setActionError("");
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (isSaving) return;

    setIsFormOpen(false);
    setEditingWallet(null);
    setForm(emptyForm);
    setFormError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    setActionError("");

    const address = form.address.trim();

    if (!address) {
      setFormError("Wallet address is required.");
      return;
    }

    const payload: CreateDepositWalletPayload = {
      asset: form.asset,
      network: form.network,
      address,
      label: form.label.trim(),
    };

    try {
      if (editingWallet) {
        await updateMutation.mutateAsync({
          walletId: editingWallet._id,
          payload,
        });
      } else {
        await createMutation.mutateAsync(payload);
      }

      closeFormModal();
    } catch (err) {
      setFormError(
        getErrorMessage(err, "Unable to save deposit wallet.")
      );
    }
  };

  // ==========================================
  // WALLET ACTIONS
  // ==========================================

  const handleToggleStatus = async (wallet: DepositWallet) => {
    setActionError("");

    try {
      await statusMutation.mutateAsync({
        walletId: wallet._id,
        payload: { isActive: !wallet.isActive },
      });
    } catch (err) {
      setActionError(
        getErrorMessage(err, "Unable to update wallet status.")
      );
    }
  };

  const handleDelete = async () => {
    if (!walletToDelete) return;

    setActionError("");

    try {
      await deleteMutation.mutateAsync({
        walletId: walletToDelete._id,
        });
      setWalletToDelete(null);

      if (selectedWallet?._id === walletToDelete._id) {
        setSelectedWallet(null);
      }
    } catch (err) {
      setActionError(
        getErrorMessage(err, "Unable to delete deposit wallet.")
      );
      setWalletToDelete(null);
    }
  };

  const handleCopyAddress = async (wallet: DepositWallet) => {
    try {
      await navigator.clipboard.writeText(wallet.address);
      setCopiedId(wallet._id);
      window.setTimeout(() => setCopiedId(""), 1800);
    } catch {
      setActionError("Unable to copy wallet address.");
    }
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="min-h-screen space-y-6 bg-[#1B1F27] p-4 text-white sm:p-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#E1161F]/10 p-3">
              <Wallet className="h-6 w-6 text-[#E1161F]" />
            </div>

            <div>
              <h1 className="text-xl font-semibold sm:text-2xl">
                Deposit Wallets
              </h1>
              <p className="mt-1 text-sm text-gray-400">
                Manage the cryptocurrency addresses users deposit into.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#E1161F] px-5 py-3 text-sm font-medium transition hover:bg-red-700"
        >
          <Plus size={18} />
          Add Deposit Wallet
        </button>
      </div>

      {/* ACTION ERROR */}
      {actionError && (
        <div className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <p>{actionError}</p>
          <button
            type="button"
            onClick={() => setActionError("")}
            className="ml-auto"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Wallets"
          value={wallets.length}
          icon={<Wallet size={20} />}
        />
        <StatCard
          title="Active Wallets"
          value={activeCount}
          icon={<CheckCircle2 size={20} />}
          accent="text-green-400"
        />
        <StatCard
          title="Inactive Wallets"
          value={inactiveCount}
          icon={<XCircle size={20} />}
          accent="text-yellow-400"
        />
      </div>

      {/* FILTERS */}
      <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#20252E] p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
          />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search asset, network, label or address..."
            className="w-full rounded-lg border border-white/10 bg-[#15181E] py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-gray-500 focus:border-[#E1161F]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(
              event.target.value as "All" | "Active" | "Inactive"
            )
          }
          className="rounded-lg border border-white/10 bg-[#15181E] px-4 py-3 text-sm text-white outline-none focus:border-[#E1161F]"
        >
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-sm text-gray-300 transition hover:bg-white/5 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={isFetching ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* LOADING */}
      {isLoading && (
        <div className="flex min-h-60 items-center justify-center rounded-xl border border-white/10 bg-[#20252E]">
          <div className="text-center">
            <RefreshCw className="mx-auto mb-3 animate-spin text-[#E1161F]" />
            <p className="text-sm text-gray-400">
              Loading deposit wallets...
            </p>
          </div>
        </div>
      )}

      {/* ERROR */}
      {isError && !isLoading && (
        <div className="rounded-xl border border-red-500/20 bg-[#20252E] p-8 text-center">
          <AlertTriangle className="mx-auto mb-3 text-red-400" size={28} />
          <p className="text-sm text-gray-300">
            {getErrorMessage(error, "Unable to load deposit wallets.")}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 rounded-lg bg-[#E1161F] px-4 py-2 text-sm"
          >
            Try again
          </button>
        </div>
      )}

      {/* EMPTY STATE */}
      {!isLoading && !isError && wallets.length === 0 && (
        <div className="rounded-xl border border-white/10 bg-[#20252E] px-6 py-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white/5">
            <Wallet size={25} className="text-gray-400" />
          </div>
          <h3 className="font-medium">No deposit wallets yet</h3>
          <p className="mt-2 text-sm text-gray-400">
            Add a wallet to start receiving deposits from users.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#E1161F] px-5 py-3 text-sm"
          >
            <Plus size={17} />
            Add your first wallet
          </button>
        </div>
      )}

      {/* WALLET TABLE */}
      {!isLoading && !isError && wallets.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#20252E]">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div>
              <h2 className="font-medium">Wallet Addresses</h2>
              <p className="mt-1 text-xs text-gray-400">
                {filteredWallets.length} wallet
                {filteredWallets.length === 1 ? "" : "s"} found
              </p>
            </div>
          </div>

          {filteredWallets.length === 0 ? (
            <div className="p-10 text-center text-sm text-gray-400">
              No wallets match your search or selected filter.
            </div>
          ) : (
            <>
              {/* DESKTOP TABLE */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#181C23] text-xs uppercase text-gray-400">
                    <tr>
                      <th className="px-5 py-4 font-medium">Asset</th>
                      <th className="px-5 py-4 font-medium">Network</th>
                      <th className="px-5 py-4 font-medium">Address</th>
                      <th className="px-5 py-4 font-medium">Status</th>
                      <th className="px-5 py-4 text-right font-medium">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/5">
                    {filteredWallets.map((wallet) => (
                      <tr
                        key={wallet._id}
                        className="transition hover:bg-white/[0.02]"
                      >
                        <td className="px-5 py-4">
                          <div className="font-semibold">{wallet.asset}</div>
                          <div className="mt-1 text-xs text-gray-500">
                            {wallet.label || "No label"}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-gray-300">
                          {networkLabel(wallet.network)}
                        </td>

                        <td className="max-w-[260px] px-5 py-4">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-xs text-gray-400">
                              {wallet.address}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyAddress(wallet)}
                              title="Copy address"
                              className="shrink-0 text-gray-400 hover:text-white"
                            >
                              {copiedId === wallet._id ? (
                                <CheckCircle2
                                  size={15}
                                  className="text-green-400"
                                />
                              ) : (
                                <Copy size={15} />
                              )}
                            </button>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge isActive={wallet.isActive} />
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <ActionButton
                              title="View wallet"
                              onClick={() => setSelectedWallet(wallet)}
                            >
                              <Eye size={16} />
                            </ActionButton>

                            <ActionButton
                              title="Edit wallet"
                              onClick={() => openEditModal(wallet)}
                            >
                              <Pencil size={16} />
                            </ActionButton>

                            <ActionButton
                              title={
                                wallet.isActive
                                  ? "Deactivate wallet"
                                  : "Activate wallet"
                              }
                              onClick={() => handleToggleStatus(wallet)}
                              disabled={statusMutation.isPending}
                            >
                              {wallet.isActive ? (
                                <XCircle size={16} />
                              ) : (
                                <CheckCircle2 size={16} />
                              )}
                            </ActionButton>

                            <ActionButton
                              title="Delete wallet"
                              onClick={() => setWalletToDelete(wallet)}
                              danger
                            >
                              <Trash2 size={16} />
                            </ActionButton>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* MOBILE CARDS */}
              <div className="space-y-3 p-4 md:hidden">
                {filteredWallets.map((wallet) => (
                  <div
                    key={wallet._id}
                    className="rounded-lg border border-white/10 bg-[#181C23] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">{wallet.asset}</h3>
                        <p className="mt-1 text-xs text-gray-400">
                          {networkLabel(wallet.network)}
                        </p>
                      </div>
                      <StatusBadge isActive={wallet.isActive} />
                    </div>

                    {wallet.label && (
                      <p className="mt-3 text-xs text-gray-400">
                        {wallet.label}
                      </p>
                    )}

                    <div className="mt-3 flex items-center gap-2 rounded-lg bg-[#101318] p-3">
                      <p className="min-w-0 flex-1 break-all text-xs text-gray-400">
                        {wallet.address}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleCopyAddress(wallet)}
                        className="shrink-0 text-gray-400 hover:text-white"
                      >
                        {copiedId === wallet._id ? (
                          <CheckCircle2 size={16} className="text-green-400" />
                        ) : (
                          <Copy size={16} />
                        )}
                      </button>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedWallet(wallet)}
                        className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-300"
                      >
                        <Eye size={14} />
                        View
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditModal(wallet)}
                        className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-300"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleStatus(wallet)}
                        disabled={statusMutation.isPending}
                        className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-300 disabled:opacity-50"
                      >
                        {wallet.isActive ? (
                          <XCircle size={14} />
                        ) : (
                          <CheckCircle2 size={14} />
                        )}
                        {wallet.isActive ? "Deactivate" : "Activate"}
                      </button>

                      <button
                        type="button"
                        onClick={() => setWalletToDelete(wallet)}
                        className="flex items-center gap-1.5 rounded-lg border border-red-500/20 px-3 py-2 text-xs text-red-400"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {isFormOpen && (
        <Modal onClose={closeFormModal}>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">
                {editingWallet ? "Edit Deposit Wallet" : "Add Deposit Wallet"}
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Configure the cryptocurrency address and its network.
              </p>
            </div>

            <button
              type="button"
              onClick={closeFormModal}
              disabled={isSaving}
              className="text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <FormField label="Asset">
                <div className="relative">
                  <select
                    value={form.asset}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        asset: event.target.value as DepositWalletAsset,
                      }))
                    }
                    className="w-full appearance-none rounded-lg border border-white/15 bg-[#15181E] px-4 py-3.5 pr-11 text-sm font-medium text-white outline-none transition focus:border-[#E1161F] focus:ring-2 focus:ring-[#E1161F]/10"
                    style={{ colorScheme: "dark" }}
                    required
                  >
                    {assets.map((asset) => (
                      <option key={asset} value={asset}>
                        {asset}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={18}
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                </div>
              </FormField>

              <FormField label="Network">
                <div className="relative">
                  <select
                    value={form.network}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        network: event.target.value as DepositWalletNetwork,
                      }))
                    }
                    className="w-full appearance-none rounded-lg border border-white/15 bg-[#15181E] px-4 py-3.5 pr-11 text-sm font-medium text-white outline-none transition focus:border-[#E1161F] focus:ring-2 focus:ring-[#E1161F]/10"
                    style={{ colorScheme: "dark" }}
                    required
                  >
                    {networks.map((network) => (
                      <option key={network.value} value={network.value}>
                        {network.label}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={18}
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                </div>
              </FormField>
            </div>

              <FormField label="Wallet Address">
                <div className="flex w-full items-stretch gap-2">
                  <textarea
                    value={form.address}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        address: event.target.value,
                      }))
                    }
                    rows={4}
                    placeholder="Enter or paste your public wallet address here..."
                    className="min-h-[110px] min-w-0 flex-1 resize-y rounded-lg border border-white/15 bg-[#15181E] px-4 py-3.5 text-sm leading-6 text-white outline-none transition placeholder:text-gray-500 focus:border-[#E1161F] focus:ring-2 focus:ring-[#E1161F]/10"
                    required
                  />

                  <button
                    type="button"
                    onClick={handlePasteAddress}
                    className="flex shrink-0 flex-col items-center justify-center gap-2 rounded-lg border border-[#E1161F]/30 bg-[#E1161F]/10 px-3 text-xs font-medium text-red-400 transition hover:border-[#E1161F] hover:bg-[#E1161F]/20 sm:px-4"
                  >
                    <ClipboardPaste size={19} />
                    <span>Paste</span>
                  </button>
                </div>

                <p className="mt-2 text-xs text-gray-500">
                  Enter the public address for the selected cryptocurrency network.
                </p>
              </FormField>

              <FormField label="Wallet Label (Optional)">
                <input
                  type="text"
                  value={form.label}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      label: event.target.value,
                    }))
                  }
                  placeholder="e.g. Main BTC wallet"
                  className="w-full rounded-lg border border-white/15 bg-[#15181E] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-[#E1161F] focus:ring-2 focus:ring-[#E1161F]/10"
                />
              </FormField>

            {formError && (
              <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                {formError}
              </div>
            )}

            <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3 text-xs leading-5 text-yellow-200/80">
              Double-check that the selected asset and network match this
              address. Sending funds through the wrong network may result in
              permanent loss.
            </div>

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeFormModal}
                disabled={isSaving}
                className="rounded-lg border border-white/10 px-5 py-3 text-sm text-gray-300 hover:bg-white/5 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#E1161F] px-5 py-3 text-sm font-medium hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving && <RefreshCw size={15} className="animate-spin" />}
                {isSaving
                  ? "Saving..."
                  : editingWallet
                    ? "Save Changes"
                    : "Create Wallet"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* WALLET DETAILS / QR MODAL */}
      {selectedWallet && (
        <Modal onClose={() => setSelectedWallet(null)}>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Wallet Details</h2>
              <p className="mt-1 text-xs text-gray-400">
                Deposit address and QR code.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedWallet(null)}
              className="text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          <div className="mb-5 flex items-center justify-between rounded-lg border border-white/10 bg-[#15181E] p-4">
            <div>
              <p className="text-xs text-gray-400">Asset</p>
              <p className="mt-1 text-lg font-semibold">
                {selectedWallet.asset}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                {networkLabel(selectedWallet.network)}
              </p>
            </div>
            <StatusBadge isActive={selectedWallet.isActive} />
          </div>

          <div className="flex flex-col items-center rounded-xl border border-white/10 bg-white p-6">
            <QRCodeSVG
              value={selectedWallet.address}
              size={210}
              level="H"
              includeMargin
            />
            <p className="mt-3 text-xs font-medium text-gray-700">
              {selectedWallet.asset} · {networkLabel(selectedWallet.network)}
            </p>
          </div>

          <div className="mt-5">
            <p className="mb-2 text-xs font-medium text-gray-400">
              WALLET ADDRESS
            </p>
            <div className="flex items-start gap-3 rounded-lg border border-white/10 bg-[#15181E] p-3">
              <p className="min-w-0 flex-1 break-all text-xs leading-5 text-gray-300">
                {selectedWallet.address}
              </p>
              <button
                type="button"
                onClick={() => handleCopyAddress(selectedWallet)}
                className="shrink-0 text-gray-400 hover:text-white"
                title="Copy address"
              >
                {copiedId === selectedWallet._id ? (
                  <CheckCircle2 size={17} className="text-green-400" />
                ) : (
                  <Copy size={17} />
                )}
              </button>
            </div>
          </div>

          {selectedWallet.label && (
            <div className="mt-4">
              <p className="text-xs text-gray-400">Label</p>
              <p className="mt-1 text-sm">{selectedWallet.label}</p>
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={() => openEditModal(selectedWallet)}
              className="flex items-center gap-2 rounded-lg bg-[#E1161F] px-5 py-3 text-sm hover:bg-red-700"
            >
              <Pencil size={15} />
              Edit Wallet
            </button>
          </div>
        </Modal>
      )}

      {/* DELETE CONFIRMATION */}
      {walletToDelete && (
        <Modal onClose={() => setWalletToDelete(null)}>
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10">
              <Trash2 size={25} className="text-red-400" />
            </div>

            <h2 className="text-lg font-semibold">Delete Deposit Wallet?</h2>
            <p className="mt-2 text-sm leading-6 text-gray-400">
              You are about to delete the{" "}
              <span className="font-semibold text-white">
                {walletToDelete.asset}
              </span>{" "}
              wallet on{" "}
              <span className="font-semibold text-white">
                {networkLabel(walletToDelete.network)}
              </span>
              . Users will no longer be able to use this wallet.
            </p>

            <p className="mt-3 text-xs text-yellow-300/80">
              Existing deposit records retain their saved wallet address.
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => setWalletToDelete(null)}
                disabled={deleteMutation.isPending}
                className="rounded-lg border border-white/10 px-5 py-3 text-sm text-gray-300 hover:bg-white/5"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-medium hover:bg-red-700 disabled:opacity-50"
              >
                {deleteMutation.isPending && (
                  <RefreshCw size={15} className="animate-spin" />
                )}
                {deleteMutation.isPending ? "Deleting..." : "Delete Wallet"}
              </button>
            </div>
          </div>
        </Modal>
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
  icon,
  accent = "text-[#E1161F]",
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#20252E] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">{title}</p>
        <span className={accent}>{icon}</span>
      </div>
      <p className="mt-4 text-2xl font-semibold">{value}</p>
    </div>
  );
}

function StatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        isActive
          ? "bg-green-500/10 text-green-400"
          : "bg-yellow-500/10 text-yellow-400"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isActive ? "bg-green-400" : "bg-yellow-400"
        }`}
      />
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}

function ActionButton({
  children,
  title,
  onClick,
  disabled = false,
  danger = false,
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg border border-white/10 p-2 transition disabled:opacity-40 ${
        danger
          ? "text-red-400 hover:border-red-500/30 hover:bg-red-500/10"
          : "text-gray-400 hover:bg-white/5 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex w-full flex-col gap-2.5">
      <label className="text-sm font-semibold text-gray-200">
        {label}
      </label>

      {children}
    </div>
  );
}  

function Modal({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="my-auto w-full max-w-xl rounded-xl border border-white/10 bg-[#1B1F27] p-5 shadow-2xl sm:p-6">
        {children}
      </div>
    </div>
  );
}
