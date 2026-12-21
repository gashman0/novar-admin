
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  Wallet,
  Bitcoin,
  CheckCircle2,
  Loader2,
  AlertCircle,
  UserRound,
  DollarSign,
  RefreshCw,
} from "lucide-react";

import {
  useSearchFundingCustomers,
  useWalletFundingQuote,
  useFundCustomerWallet,
} from "../../network/user/queries";

import type { CryptoAsset } from "../../network/user/types";

const assets: CryptoAsset[] = ["BTC", "ETH", "USDT", "BNB", "SOL"];

const formatUSD = (value: number) =>
  `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatCrypto = (value: number) =>
  value.toLocaleString("en-US", {
    maximumFractionDigits: 12,
  });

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

  if (error instanceof Error) return error.message;

  return fallback;
};

const FundCustomer = () => {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<{
    id: string;
    name: string;
    email: string;
  } | null>(null);

  const [asset, setAsset] = useState<CryptoAsset>("USDT");
  const [amountInput, setAmountInput] = useState("");
  const [description, setDescription] = useState("");

  const [successMessage, setSuccessMessage] = useState("");
  const [fundingResult, setFundingResult] = useState<{
    transactionId: string;
    asset: CryptoAsset;
    amount: number;
    amountUSD: number;
    priceUSD: number;
    assetBalance: number;
    assetValueUSD: number;
    totalBalanceUSD: number;
  } | null>(null);

  // Keep the same idempotency key when retrying an identical request.
  const idempotencyRef = useRef<{
    fingerprint: string;
    key: string;
  } | null>(null);

  const amountUSD = Number(amountInput);

  const validAmount =
    amountInput.trim() !== "" &&
    Number.isFinite(amountUSD) &&
    amountUSD > 0 &&
    amountUSD <= 1000000000 &&
    Math.round(amountUSD * 100) / 100 === amountUSD;

  // Debounce customer searches.
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [search]);

  const {
    data: customerResponse,
    isLoading: searchingCustomers,
    isFetching: fetchingCustomers,
  } = useSearchFundingCustomers(debouncedSearch);

  const {
    data: quoteResponse,
    isLoading: loadingQuote,
    isFetching: fetchingQuote,
    isError: quoteError,
    error: quoteErrorDetails,
    refetch: refreshQuote,
  } = useWalletFundingQuote(asset, amountUSD);

  const fundMutation = useFundCustomerWallet();

  const quote = quoteResponse?.quote;

  const customers = customerResponse?.customers ?? [];

  const handleCustomerSelect = (customer: {
    id: string;
    name: string;
    email: string;
  }) => {
    setSelectedCustomer(customer);
    setSearch("");
    setDebouncedSearch("");
    setSuccessMessage("");
    setFundingResult(null);
  };

  const handleFunding = async () => {
    if (!selectedCustomer || !validAmount || !quote) return;

    const confirmed = window.confirm(
      `Confirm funding ${selectedCustomer.name} with ${formatUSD(
        amountUSD
      )} in ${asset}?\n\nEstimated amount: ${formatCrypto(
        quote.cryptoAmount
      )} ${asset}\n\nThe final credited amount will use the execution price fetched by the server.`
    );

    if (!confirmed) return;

    const payload = {
      userId: selectedCustomer.id,
      asset,
      amountUSD,
      description: description.trim() || undefined,
    };

    const fingerprint = JSON.stringify(payload);

    if (
      !idempotencyRef.current ||
      idempotencyRef.current.fingerprint !== fingerprint
    ) {
      idempotencyRef.current = {
        fingerprint,
        key: crypto.randomUUID(),
      };
    }

    try {
      const response = await fundMutation.mutateAsync({
        payload,
        idempotencyKey: idempotencyRef.current.key,
      });

      setFundingResult(response.funding);
      setSuccessMessage(response.message);

      idempotencyRef.current = null;
      setAmountInput("");
      setDescription("");
    } catch {
      // Keep the idempotency key so retrying the same request
      // cannot accidentally credit the wallet twice.
    }
  };

  const resetFunding = () => {
    setSelectedCustomer(null);
    setSearch("");
    setDebouncedSearch("");
    setAmountInput("");
    setDescription("");
    setFundingResult(null);
    setSuccessMessage("");
    idempotencyRef.current = null;
  };

  return (
    <div className="mx-auto max-w-5xl space-y-7 text-white">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate("/admin/deposits")}
            className="mb-4 flex items-center gap-2 text-sm text-white/50 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to deposits
          </button>

          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Fund Customer Wallet
          </h2>

          <p className="mt-2 text-sm text-white/45">
            Manually credit a customer's cryptocurrency wallet.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-lg border border-white/10 bg-[#1C2028] px-3 py-2 text-xs text-white/50">
          <Wallet size={15} className="text-[#E1161F]" />
          Admin wallet credit
        </div>
      </div>

      {/* Success */}
      {successMessage && fundingResult && (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2
              size={22}
              className="mt-0.5 shrink-0 text-emerald-400"
            />

            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-emerald-400">
                Wallet funded successfully
              </h3>

              <p className="mt-1 text-sm text-white/60">
                {successMessage}
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-white/40">
                    Credited amount
                  </p>
                  <p className="mt-1 font-semibold">
                    {formatCrypto(fundingResult.amount)}{" "}
                    {fundingResult.asset}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-white/40">
                    USD value
                  </p>
                  <p className="mt-1 font-semibold">
                    {formatUSD(fundingResult.amountUSD)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-white/40">
                    Execution price
                  </p>
                  <p className="mt-1 font-semibold">
                    {formatUSD(fundingResult.priceUSD)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-white/40">
                    Updated wallet value
                  </p>
                  <p className="mt-1 font-semibold">
                    {formatUSD(fundingResult.totalBalanceUSD)}
                  </p>
                </div>
              </div>

              <p className="mt-4 break-all text-xs text-white/40">
                Transaction ID: {fundingResult.transactionId}
              </p>

              <button
                type="button"
                onClick={resetFunding}
                className="mt-5 rounded-lg bg-[#E1161F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c9131b]"
              >
                Fund Another Customer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Funding form */}
      {!fundingResult && (
        <div className="grid gap-6 lg:grid-cols-[1fr_0.85fr]">
          {/* Left column */}
          <div className="space-y-6">
            {/* Customer selection */}
            <section className="rounded-xl border border-white/10 bg-[#1C2028] p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#E1161F]/10 text-[#E1161F]">
                  <UserRound size={19} />
                </div>

                <div>
                  <h3 className="font-semibold">
                    Select Customer
                  </h3>
                  <p className="mt-1 text-xs text-white/40">
                    Search by customer name or email.
                  </p>
                </div>
              </div>

              {selectedCustomer ? (
                <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-[#E1161F]/20 bg-[#E1161F]/5 p-4">
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {selectedCustomer.name}
                    </p>
                    <p className="mt-1 truncate text-xs text-white/45">
                      {selectedCustomer.email}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCustomer(null);
                      setFundingResult(null);
                    }}
                    className="shrink-0 rounded-lg border border-white/10 px-3 py-2 text-xs text-white/60 transition hover:bg-white/5 hover:text-white"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <>
                  <div className="mt-5 flex h-12 items-center gap-3 rounded-lg border border-white/10 bg-[#15181E] px-4 focus-within:border-[#E1161F]/50">
                    <Search size={17} className="text-white/35" />

                    <input
                      type="text"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Enter customer name or email..."
                      className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/30"
                    />

                    {fetchingCustomers && (
                      <Loader2
                        size={17}
                        className="animate-spin text-white/40"
                      />
                    )}
                  </div>

                  {debouncedSearch.length >= 2 && (
                    <div className="mt-3 overflow-hidden rounded-lg border border-white/10">
                      {searchingCustomers ? (
                        <div className="p-5 text-center text-sm text-white/40">
                          Searching customers...
                        </div>
                      ) : customers.length > 0 ? (
                        customers.map((customer) => (
                          <button
                            key={customer.id}
                            type="button"
                            onClick={() =>
                              handleCustomerSelect(customer)
                            }
                            className="flex w-full items-center gap-3 border-b border-white/5 p-4 text-left transition last:border-0 hover:bg-white/5"
                          >
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/5 text-xs font-bold text-white/60">
                              {customer.name
                                .slice(0, 2)
                                .toUpperCase()}
                            </div>

                            <div className="min-w-0">
                              <p className="text-sm font-medium">
                                {customer.name}
                              </p>
                              <p className="mt-1 truncate text-xs text-white/40">
                                {customer.email}
                              </p>
                            </div>
                          </button>
                        ))
                      ) : (
                        <p className="p-5 text-center text-sm text-white/40">
                          No customers found.
                        </p>
                      )}
                    </div>
                  )}

                  {search.trim().length < 2 && (
                    <p className="mt-3 text-xs text-white/35">
                      Enter at least two characters to search.
                    </p>
                  )}
                </>
              )}
            </section>

            {/* Funding details */}
            <section className="rounded-xl border border-white/10 bg-[#1C2028] p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#E1161F]/10 text-[#E1161F]">
                  <DollarSign size={19} />
                </div>

                <div>
                  <h3 className="font-semibold">
                    Funding Details
                  </h3>
                  <p className="mt-1 text-xs text-white/40">
                    Specify the USD amount and wallet asset.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-5">
                <div>
                  <label className="mb-2 block text-xs font-medium text-white/55">
                    Cryptocurrency
                  </label>

                  <div className="grid grid-cols-5 gap-2">
                    {assets.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => {
                          setAsset(item);
                          setFundingResult(null);
                        }}
                        className={`rounded-lg border py-3 text-xs font-bold transition ${
                          asset === item
                            ? "border-[#E1161F]/60 bg-[#E1161F]/10 text-white"
                            : "border-white/10 bg-[#15181E] text-white/50 hover:border-white/20"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="funding-amount"
                    className="mb-2 block text-xs font-medium text-white/55"
                  >
                    Funding Amount (USD)
                  </label>

                  <div className="flex h-12 items-center gap-3 rounded-lg border border-white/10 bg-[#15181E] px-4 focus-within:border-[#E1161F]/50">
                    <span className="text-sm text-white/40">$</span>

                    <input
                      id="funding-amount"
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={amountInput}
                      onChange={(event) => {
                        setAmountInput(event.target.value);
                        setFundingResult(null);
                      }}
                      placeholder="0.00"
                      className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/25"
                    />

                    <span className="text-xs text-white/35">
                      USD
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-white/35">
                    Enter the amount in USD. The system calculates the cryptocurrency equivalent.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="funding-description"
                    className="mb-2 block text-xs font-medium text-white/55"
                  >
                    Description (Optional)
                  </label>

                  <textarea
                    id="funding-description"
                    value={description}
                    onChange={(event) =>
                      setDescription(event.target.value.slice(0, 250))
                    }
                    rows={3}
                    maxLength={250}
                    placeholder="Reason for this wallet funding..."
                    className="w-full resize-none rounded-lg border border-white/10 bg-[#15181E] p-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-[#E1161F]/50"
                  />

                  <p className="mt-1 text-right text-[10px] text-white/30">
                    {description.length}/250
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Right column */}
          <div className="space-y-6">
            {/* Conversion preview */}
            <section className="rounded-xl border border-white/10 bg-[#1C2028] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold">
                    Conversion Preview
                  </h3>
                  <p className="mt-1 text-xs text-white/40">
                    Current market price estimate.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!validAmount || loadingQuote}
                  onClick={() => refreshQuote()}
                  aria-label="Refresh conversion quote"
                  className="rounded-lg border border-white/10 p-2 text-white/45 transition hover:bg-white/5 hover:text-white disabled:opacity-30"
                >
                  <RefreshCw
                    size={16}
                    className={fetchingQuote ? "animate-spin" : ""}
                  />
                </button>
              </div>

              <div className="mt-6 rounded-xl bg-[#15181E] p-5">
                <p className="text-xs text-white/40">
                  Customer funding amount
                </p>

                <p className="mt-2 text-2xl font-bold">
                  {validAmount ? formatUSD(amountUSD) : "$0.00"}
                </p>

                <div className="my-5 border-t border-white/10" />

                <p className="text-xs text-white/40">
                  Estimated crypto amount
                </p>

                {loadingQuote ? (
                  <div className="mt-3 flex items-center gap-2 text-sm text-white/40">
                    <Loader2 size={16} className="animate-spin" />
                    Fetching market price...
                  </div>
                ) : quote ? (
                  <>
                    <p className="mt-2 break-all text-2xl font-bold text-[#E1161F]">
                      {formatCrypto(quote.cryptoAmount)}
                    </p>

                    <p className="mt-1 text-xs text-white/40">
                      {asset}
                    </p>

                    <div className="mt-5 rounded-lg border border-white/5 bg-white/[0.02] p-3">
                      <p className="text-xs text-white/40">
                        Current price
                      </p>
                      <p className="mt-1 text-sm font-semibold">
                        {formatUSD(quote.priceUSD)} / {asset}
                      </p>
                    </div>
                  </>
                ) : (
                  <p className="mt-3 text-sm text-white/35">
                    Enter a valid USD amount to calculate the conversion.
                  </p>
                )}

                {quoteError && (
                  <div className="mt-4 flex items-start gap-2 text-xs text-red-400">
                    <AlertCircle size={15} className="mt-0.5 shrink-0" />
                    <span>
                      {getErrorMessage(
                        quoteErrorDetails,
                        "Unable to retrieve the conversion price."
                      )}
                    </span>
                  </div>
                )}
              </div>

              <p className="mt-4 text-xs leading-5 text-white/35">
                This is an indicative quote. The final credited crypto amount is calculated using the fresh execution price retrieved by the backend when funding is confirmed.
              </p>
            </section>

            {/* Confirmation */}
            <section className="rounded-xl border border-white/10 bg-[#1C2028] p-5 sm:p-6">
              <h3 className="font-semibold">
                Funding Confirmation
              </h3>

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-white/40">Customer</span>
                  <span className="max-w-[65%] truncate text-right font-medium">
                    {selectedCustomer?.name ?? "Not selected"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-white/40">Asset</span>
                  <span className="font-semibold">{asset}</span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-white/40">USD amount</span>
                  <span className="font-semibold">
                    {validAmount ? formatUSD(amountUSD) : "$0.00"}
                  </span>
                </div>
              </div>

              {fundMutation.isError && (
                <div className="mt-5 flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-400">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span>
                    {getErrorMessage(
                      fundMutation.error,
                      "Unable to fund customer wallet. Please try again."
                    )}
                  </span>
                </div>
              )}

              <button
                type="button"
                disabled={
                  !selectedCustomer ||
                  !validAmount ||
                  !quote ||
                  fundMutation.isPending
                }
                onClick={handleFunding}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#E1161F] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#c9131b] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {fundMutation.isPending ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Processing Funding...
                  </>
                ) : (
                  <>
                    <Wallet size={17} />
                    Confirm and Fund Wallet
                  </>
                )}
              </button>

              <p className="mt-3 text-center text-[11px] leading-5 text-white/30">
                This action directly credits the selected customer's wallet and creates an admin funding transaction.
              </p>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};

export default FundCustomer;
