import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import {
  me,
  users,
  deposits,
  depositDetail,
  approveDeposit,
  rejectDeposit,
  dashboard,
  withdrawals,
  withdrawalDetail,
  processWithdrawal,
  completeWithdrawal,
  rejectWithdrawal,
  failWithdrawal,
  transactions,
  investments,
  investmentPlans,
  createInvestmentPlan,
  updateInvestmentPlan,
  updateInvestmentPlanStatus,
  deleteInvestmentPlan,
  allReferrals,
  referralById,
  depositWallets,
  createDepositWallet, 
  updateDepositWallet,
  updateDepositWalletStatus,
  deleteDepositWallet,
  contactMessage,
  contactMessages,
  updateContactMessageStatus,
  replyToContactMessage,
  sendCustomerEmail,
  searchFundingCustomers,
  fundCustomerWallet,
  getWalletFundingQuote,
} from ".";
import queryKeys from "../query-keys";
import type {
  MeResponse,
  GetAllDepositsResponse,
  DepositDetailsResponse,
  RejectDepositPayload,
  AdminDashboardResponse,
  GetUsersResponse,
  GetUsersParams,
  GetAllWithdrawalsResponse, 
  WithdrawalActionResponse,
  GetWithdrawalsParams,
  WithdrawalDetailsResponse,
  CompleteWithdrawalPayload,
  GetAdminTransactionsParams,
  GetAdminTransactionsResponse,
  GetAdminInvestmentsParams,
  GetAdminInvestmentsResponse,
  GetInvestmentPlansParams,
  GetInvestmentPlansResponse,
  CreateInvestmentPlanPayload,
  UpdateInvestmentPlanPayload,
  UpdateInvestmentPlanStatusPayload,
  InvestmentPlanResponse,
  UpdateInvestmentPlanStatusResponse,
  DeleteInvestmentPlanResponse,
  GetAllReferralsParams,
  DepositWallet,
  DepositWalletResponse,
  CreateDepositWalletPayload,
  UpdateDepositWalletPayload,
  UpdateDepositWalletStatusPayload,
  GetDepositWalletsResponse,
  DeleteDepositWalletResponse,
  GetContactMessagesParams,
  GetContactMessagesResponse,
  ContactMessageDetailsResponse,
  UpdateContactMessageStatusPayload,
  UpdateContactMessageStatusResponse,
  ReplyToContactMessagePayload,
  ReplyToContactMessageResponse,
  SendCustomerEmailPayload,
  SendCustomerEmailResponse,
  SearchFundingCustomersResponse,
  FundCustomerWalletPayload,
  FundCustomerWalletResponse,
  WalletFundingQuoteResponse,
  CryptoAsset
} from "./types";
import { AxiosError } from "axios";

export const useMe = () => {
  return useQuery<MeResponse>({
    queryKey: [queryKeys.users.getMe],
    queryFn: me,
    retry: false,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};

export const useUsers = (params: GetUsersParams) => {
  return useQuery<GetUsersResponse>({
    queryKey: [queryKeys.users.getUsers, params],
    queryFn: () =>users(params),
    retry: false,
    staleTime: 1000 * 60 * 5,
    refetchInterval: false,
    placeholderData: keepPreviousData,
  });
};

export const useDeposits = () => {
  return useQuery<GetAllDepositsResponse>({
    queryKey: [queryKeys.users.getDeposits],
    queryFn: deposits,
    retry: false,
    staleTime: 1000 * 60 * 5,
    refetchInterval: false,
  });
};

export const useDepositDetail = (depositId: string) => {
  return useQuery<DepositDetailsResponse>({
    queryKey: [queryKeys.users.getDepositDetail, depositId],
    queryFn: () => depositDetail(depositId),
    enabled: !!depositId,
    retry: false,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};

// Approve deposit
export const useApproveDeposit = () => {
  const queryClient = useQueryClient();

  return useMutation<
    unknown,
    AxiosError<{ message: string }>,
    { depositId: string }
  >({
    mutationFn: ({ depositId }) => approveDeposit(depositId),

    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [queryKeys.users.getDeposits],
        }),
        queryClient.invalidateQueries({
          queryKey: [
            queryKeys.users.getDepositDetail,
            variables.depositId,
          ],
        }),
      ]);
    },
  });
};


// Reject deposit
export const useRejectDeposit = () => {
  const queryClient = useQueryClient();

  return useMutation<
    unknown,
    AxiosError<{ message: string }>,
    { depositId: string; reason: string }
  >({
    mutationFn: ({ depositId, reason }) =>
      rejectDeposit(depositId, { reason }),

    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [queryKeys.users.getDeposits],
        }),
        queryClient.invalidateQueries({
          queryKey: [
            queryKeys.users.getDepositDetail,
            variables.depositId,
          ],
        }),
      ]);
    },
  });
};

export const useDashboard = () => {
  return useQuery<AdminDashboardResponse>({
    queryKey: [queryKeys.users.getAdminDashboard],
    queryFn: dashboard,
    retry: false,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  })
}


// ==========================================
// WITHDRAWAL QUERIES
// ==========================================

// Get all withdrawals
export const useWithdrawals = (params: GetWithdrawalsParams) => {
  return useQuery<GetAllWithdrawalsResponse>({
    queryKey: [queryKeys.users.getWithdrawals, params],
    queryFn: () => withdrawals(params),
    retry: false,
    staleTime: 1000 * 60 * 5,
    refetchInterval: false,
    placeholderData: keepPreviousData,
  });
};

// Get withdrawal details
export const useWithdrawalDetail = (withdrawalId: string) => {
  return useQuery<WithdrawalDetailsResponse>({
    queryKey: [
      queryKeys.users.getWithdrawalDetail,
      withdrawalId,
    ],
    queryFn: () => withdrawalDetail(withdrawalId),
    enabled: !!withdrawalId,
    retry: false,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};

// Shared cache invalidation
const invalidateWithdrawalQueries = async (
  queryClient: ReturnType<typeof useQueryClient>,
  withdrawalId?: string
) => {
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: [queryKeys.users.getWithdrawals],
    }),

    queryClient.invalidateQueries({
      queryKey: [queryKeys.users.getAdminDashboard],
    }),

    ...(withdrawalId
      ? [
          queryClient.invalidateQueries({
            queryKey: [
              queryKeys.users.getWithdrawalDetail,
              withdrawalId,
            ],
          }),
        ]
      : []),
  ]);
};

// Move withdrawal to processing
export const useProcessWithdrawal = () => {
  const queryClient = useQueryClient();

  return useMutation<
    WithdrawalActionResponse,
    AxiosError<{ message: string }>,
    { withdrawalId: string }
  >({
    mutationFn: ({ withdrawalId }) =>
      processWithdrawal(withdrawalId),

    onSuccess: async (_, variables) => {
      await invalidateWithdrawalQueries(
        queryClient,
        variables.withdrawalId
      );
    },
  });
};

// Complete withdrawal
export const useCompleteWithdrawal = () => {
  const queryClient = useQueryClient();

  return useMutation<
    WithdrawalActionResponse,
    AxiosError<{ message: string }>,
    {
      withdrawalId: string;
      payload: CompleteWithdrawalPayload;
    }
  >({
    mutationFn: ({ withdrawalId, payload }) =>
      completeWithdrawal(withdrawalId, payload),

    onSuccess: async (_, variables) => {
      await invalidateWithdrawalQueries(
        queryClient,
        variables.withdrawalId
      );
    },
  });
};

// Reject withdrawal
export const useRejectWithdrawal = () => {
  const queryClient = useQueryClient();

  return useMutation<
    WithdrawalActionResponse,
    AxiosError<{ message: string }>,
    {
      withdrawalId: string;
      reason: string;
    }
  >({
    mutationFn: ({ withdrawalId, reason }) =>
      rejectWithdrawal(withdrawalId, { reason }),

    onSuccess: async (_, variables) => {
      await invalidateWithdrawalQueries(
        queryClient,
        variables.withdrawalId
      );
    },
  });
};

// Mark withdrawal as failed
export const useFailWithdrawal = () => {
  const queryClient = useQueryClient();

  return useMutation<
    WithdrawalActionResponse,
    AxiosError<{ message: string }>,
    {
      withdrawalId: string;
      reason: string;
    }
  >({
    mutationFn: ({ withdrawalId, reason }) =>
      failWithdrawal(withdrawalId, { reason }),

    onSuccess: async (_, variables) => {
      await invalidateWithdrawalQueries(
        queryClient,
        variables.withdrawalId
      );
    },
  });
};



// ==========================================
// ADMIN TRANSACTIONS QUERY
// ==========================================

export const useAdminTransactions = (
  params: GetAdminTransactionsParams
) => {
  return useQuery<GetAdminTransactionsResponse>({
    queryKey: [queryKeys.users.getAllTransactions, params],
    queryFn: () => transactions(params),
    retry: false,
    staleTime: 1000 * 60 * 5,
    refetchInterval: false,
    placeholderData: keepPreviousData,
  });
};

export const useAdminInvestments = (
  params: GetAdminInvestmentsParams,
) => {
  return useQuery<GetAdminInvestmentsResponse>({
    queryKey: [queryKeys.users.getAllInvestments, params],
    queryFn: () => investments(params),
    retry: false,
    staleTime: 1000 * 60 * 5,
    refetchInterval: false,
    placeholderData: keepPreviousData,
  });
};

// ==========================================
// ADMIN INVESTMENT PLANS QUERIES
// ==========================================

// Get all investment plans
export const useInvestmentPlans = (
  params: GetInvestmentPlansParams
) => {
  return useQuery<GetInvestmentPlansResponse>({
    queryKey: [
      queryKeys.users.getInvestmentPlans,
      params,
    ],
    queryFn: () => investmentPlans(params),
    retry: false,
    staleTime: 1000 * 60 * 5,
    refetchInterval: false,
    placeholderData: keepPreviousData,
  });
};

// Shared investment plan cache invalidation
const invalidateInvestmentPlanQueries = async (
  queryClient: ReturnType<typeof useQueryClient>
) => {
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: [queryKeys.users.getInvestmentPlans],
    }),

    queryClient.invalidateQueries({
      queryKey: [queryKeys.users.getAllInvestments],
    }),

    queryClient.invalidateQueries({
      queryKey: [queryKeys.users.getAdminDashboard],
    }),
  ]);
};

// Create investment plan
export const useCreateInvestmentPlan = () => {
  const queryClient = useQueryClient();

  return useMutation<
    InvestmentPlanResponse,
    AxiosError<{ message: string }>,
    CreateInvestmentPlanPayload
  >({
    mutationFn: createInvestmentPlan,

    onSuccess: async () => {
      await invalidateInvestmentPlanQueries(queryClient);
    },
  });
};

// Update investment plan
export const useUpdateInvestmentPlan = () => {
  const queryClient = useQueryClient();

  return useMutation<
    InvestmentPlanResponse,
    AxiosError<{ message: string }>,
    {
      planId: string;
      payload: UpdateInvestmentPlanPayload;
    }
  >({
    mutationFn: ({ planId, payload }) =>
      updateInvestmentPlan(planId, payload),

    onSuccess: async () => {
      await invalidateInvestmentPlanQueries(queryClient);
    },
  });
};

// Activate / deactivate investment plan
export const useUpdateInvestmentPlanStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<
    UpdateInvestmentPlanStatusResponse,
    AxiosError<{ message: string }>,
    {
      planId: string;
      payload: UpdateInvestmentPlanStatusPayload;
    }
  >({
    mutationFn: ({ planId, payload }) =>
      updateInvestmentPlanStatus(planId, payload),

    onSuccess: async () => {
      await invalidateInvestmentPlanQueries(queryClient);
    },
  });
};

// Delete investment plan
export const useDeleteInvestmentPlan = () => {
  const queryClient = useQueryClient();

  return useMutation<
    DeleteInvestmentPlanResponse,
    AxiosError<{ message: string }>,
    {
      planId: string;
    }
  >({
    mutationFn: ({ planId }) =>
      deleteInvestmentPlan(planId),

    onSuccess: async () => {
      await invalidateInvestmentPlanQueries(queryClient);
    },
  });
};

// Get all referrals
export const useAdminReferrals = (
  params: GetAllReferralsParams
) => {
  return useQuery({
    queryKey: [
      queryKeys.users.getAllReferrals,
      params,
    ],

    queryFn: () => allReferrals(params),

    retry: false,
    staleTime: 1000 * 60 * 5,
    refetchInterval: false,
    placeholderData: keepPreviousData,
  });
};

// Get referral details
export const useAdminReferral = (id: string) => {
  return useQuery({
    queryKey: [
      queryKeys.users.getReferralById,
      id,
    ],

    queryFn: () => referralById(id),

    enabled: !!id,
    retry: false,
    staleTime: 1000 * 60 * 5,
    refetchInterval: false,
  });
};


// ==========================================
// ADMIN DEPOSIT WALLET QUERIES
// ==========================================

// Get all deposit wallets
export const useDepositWallets = () => {
  return useQuery<GetDepositWalletsResponse>({
    queryKey: [queryKeys.users.getDepositWallets],
    queryFn: depositWallets,
    retry: false,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};

// Shared deposit wallet cache invalidation
const invalidateDepositWalletQueries = async (
  queryClient: ReturnType<typeof useQueryClient>
) => {
  await queryClient.invalidateQueries({
    queryKey: [queryKeys.users.getDepositWallets],
  });
};

// Create deposit wallet
export const useCreateDepositWallet = () => {
  const queryClient = useQueryClient();

  return useMutation<
    DepositWalletResponse,
    AxiosError<{ message: string }>,
    CreateDepositWalletPayload
  >({
    mutationFn: createDepositWallet,

    onSuccess: async () => {
      await invalidateDepositWalletQueries(queryClient);
    },
  });
};

// Update deposit wallet
export const useUpdateDepositWallet = () => {
  const queryClient = useQueryClient();

  return useMutation<
    DepositWalletResponse,
    AxiosError<{ message: string }>,
    {
      walletId: string;
      payload: UpdateDepositWalletPayload;
    }
  >({
    mutationFn: ({ walletId, payload }) =>
      updateDepositWallet(walletId, payload),

    onSuccess: async () => {
      await invalidateDepositWalletQueries(queryClient);
    },
  });
};

// Activate or deactivate deposit wallet
export const useUpdateDepositWalletStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<
    DepositWalletResponse,
    AxiosError<{ message: string }>,
    {
      walletId: string;
      payload: UpdateDepositWalletStatusPayload;
    }
  >({
    mutationFn: ({ walletId, payload }) =>
      updateDepositWalletStatus(walletId, payload),

    onSuccess: async () => {
      await invalidateDepositWalletQueries(queryClient);
    },
  });
};

// Delete deposit wallet
export const useDeleteDepositWallet = () => {
  const queryClient = useQueryClient();

  return useMutation<
    DeleteDepositWalletResponse,
    AxiosError<{ message: string }>,
    {
      walletId: string;
    }
  >({
    mutationFn: ({ walletId }) =>
      deleteDepositWallet(walletId),

    onSuccess: async () => {
      await invalidateDepositWalletQueries(queryClient);
    },
  });
};


// ==========================================
// ADMIN CONTACT MESSAGES QUERIES
// ==========================================

// Get all contact messages
export const useContactMessages = (
  params: GetContactMessagesParams
) => {
  return useQuery<GetContactMessagesResponse>({
    queryKey: [
      queryKeys.users.getContactMessages,
      params,
    ],
    queryFn: () => contactMessages(params),
    retry: false,
    staleTime: 1000 * 60 * 5,
    refetchInterval: false,
    placeholderData: keepPreviousData,
  });
};

// Get contact message details
export const useContactMessage = (id: string) => {
  return useQuery<ContactMessageDetailsResponse>({
    queryKey: [
      queryKeys.users.getContactMessage,
      id,
    ],
    queryFn: () => contactMessage(id),
    enabled: !!id,
    retry: false,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};

// Shared contact message cache invalidation
const invalidateContactMessageQueries = async (
  queryClient: ReturnType<typeof useQueryClient>,
  id?: string
) => {
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: [queryKeys.users.getContactMessages],
    }),

    ...(id
      ? [
          queryClient.invalidateQueries({
            queryKey: [
              queryKeys.users.getContactMessage,
              id,
            ],
          }),
        ]
      : []),
  ]);
};

// Update contact message status
export const useUpdateContactMessageStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<
    UpdateContactMessageStatusResponse,
    AxiosError<{ message: string }>,
    {
      id: string;
      payload: UpdateContactMessageStatusPayload;
    }
  >({
    mutationFn: ({ id, payload }) =>
      updateContactMessageStatus(id, payload),

    onSuccess: async (_, variables) => {
      await invalidateContactMessageQueries(
        queryClient,
        variables.id
      );
    },
  });
};

export const useReplyToContactMessage = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ReplyToContactMessageResponse,
    AxiosError<{ message: string }>,
    { id: string; payload: ReplyToContactMessagePayload }
  >({
    mutationFn: ({ id, payload }) =>
      replyToContactMessage(id, payload),

    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [queryKeys.users.getContactMessages],
        }),

        queryClient.invalidateQueries({
          queryKey: [queryKeys.users.getContactMessage, variables.id],
        }),
      ]);
    },
  });
};

// ==========================================
// ADMIN SEND CUSTOMER EMAIL QUERY
// ==========================================

export const useSendCustomerEmail = () => {
  return useMutation<
    SendCustomerEmailResponse,
    AxiosError<{ message: string }>,
    {
      userId: string;
      payload: SendCustomerEmailPayload;
    }
  >({
    mutationFn: ({ userId, payload }) =>
      sendCustomerEmail(userId, payload),
  });
};

// ==========================================
// ADMIN WALLET FUNDING QUERIES
// ==========================================

export const useSearchFundingCustomers = (search: string) => {
  return useQuery<SearchFundingCustomersResponse>({
    queryKey: [
      queryKeys.users.getFundingCustomers,
      search,
    ],
    queryFn: () => searchFundingCustomers(search),
    enabled: search.trim().length >= 2,
    retry: false,
    staleTime: 1000 * 30,
  });
};

export const useWalletFundingQuote = (
  asset: CryptoAsset,
  amountUSD: number
) => {
  return useQuery<WalletFundingQuoteResponse>({
    queryKey: [
      queryKeys.users.getWalletFundingQuote,
      asset,
      amountUSD,
    ],
    queryFn: () => getWalletFundingQuote(asset, amountUSD),
    enabled:
      Number.isFinite(amountUSD) &&
      amountUSD > 0 &&
      Math.round(amountUSD * 100) / 100 === amountUSD,
    retry: false,
    staleTime: 1000 * 30,
    refetchOnWindowFocus: false,
  });
};

export const useFundCustomerWallet = () => {
  const queryClient = useQueryClient();

  return useMutation<
    FundCustomerWalletResponse,
    AxiosError<{ message: string }>,
    {
      payload: FundCustomerWalletPayload;
      idempotencyKey: string;
    }
  >({
    mutationFn: ({ payload, idempotencyKey }) =>
      fundCustomerWallet(payload, idempotencyKey),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [queryKeys.users.getUsers],
        }),
        queryClient.invalidateQueries({
          queryKey: [queryKeys.users.getAllTransactions],
        }),
        queryClient.invalidateQueries({
          queryKey: [queryKeys.users.getAdminDashboard],
        }),
      ]);
    },
  });
};