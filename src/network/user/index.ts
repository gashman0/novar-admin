import api from "../../api/axios";
import routes from "../routes";
import type{ 
  RejectDepositPayload, 
  GetUsersParams, 
  GetWithdrawalsParams, 
  CompleteWithdrawalPayload, 
  RejectWithdrawalPayload, 
  FailWithdrawalPayload, 
  GetAdminTransactionsParams, 
  GetAdminInvestmentsParams, 
  CreateInvestmentPlanPayload, 
  UpdateInvestmentPlanPayload, 
  UpdateInvestmentPlanStatusResponse, 
  GetInvestmentPlansParams, 
  UpdateInvestmentPlanStatusPayload, 
  GetAllReferralsParams, 
  GetAllReferralsResponse, 
  GetReferralByIdResponse, 
  UpdateDepositWalletPayload, 
  CreateDepositWalletPayload, 
  UpdateDepositWalletStatusPayload,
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
  CryptoAsset,
  WalletFundingQuoteResponse,
} from "./types";




export const me = async () => {
    try {
        const response = await api.get(routes.dashboard.me);

        return response.data;
    } catch (error) {
        throw error;
    }
}

export const users = async (params: GetUsersParams) => {
  const response = await api.get(routes.dashboard.users, {
    params,
  });

  return response.data;
};

export const deposits = async () => {
    try {
        const response = await api.get(routes.dashboard.deposits);

        return response.data;
    } catch (error) {
        throw error;
    }
}

export const depositDetail = async (depositId: string) => {
  const response = await api.get(
    `/admin/deposits/${depositId}`
    // routes.dashboard.deposit
  );

  return response.data;
};

export const approveDeposit = async (depositId: string) => {
  const response = await api.patch(
    `/admin/deposits/${depositId}/approve`
  );

  return response.data;
};

export const rejectDeposit = async (
  depositId: string,
  payload: RejectDepositPayload
) => {
  const response = await api.patch(
    `/admin/deposits/${depositId}/reject`,
    payload
  );

  return response.data;
};

export const dashboard = async () => {
  try {
    const response = await api.get(routes.dashboard.dashboard);

    return response.data;
  } catch (error) {
    throw error;
  }
}


// ==========================================
// WITHDRAWALS
// ==========================================

// Get all withdrawals
export const withdrawals = async (params: GetWithdrawalsParams) => {
  const response = await api.get(routes.dashboard.withdrawals, {
    params,
  });

  return response.data;
};

// Get withdrawal details
export const withdrawalDetail = async (withdrawalId: string) => {
  const url = routes.dashboard.withdrawal.replace(":id", withdrawalId);

  const response = await api.get(url);

  return response.data;
};

// Move withdrawal to processing
export const processWithdrawal = async (withdrawalId: string) => {
  const url = routes.dashboard.processWithdrawal.replace(
    ":id",
    withdrawalId
  );

  const response = await api.patch(url);

  return response.data;
};

// Complete withdrawal with blockchain transaction hash
export const completeWithdrawal = async (
  withdrawalId: string,
  payload: CompleteWithdrawalPayload
) => {
  const url = routes.dashboard.completeWithdrawal.replace(
    ":id",
    withdrawalId
  );

  const response = await api.patch(url, payload);

  return response.data;
};

// Reject pending withdrawal
export const rejectWithdrawal = async (
  withdrawalId: string,
  payload: RejectWithdrawalPayload
) => {
  const url = routes.dashboard.rejectWithdrawal.replace(
    ":id",
    withdrawalId
  );

  const response = await api.patch(url, payload);

  return response.data;
};

// Mark processing withdrawal as failed
export const failWithdrawal = async (
  withdrawalId: string,
  payload: FailWithdrawalPayload
) => {
  const url = routes.dashboard.failWithdrawal.replace(
    ":id",
    withdrawalId
  );

  const response = await api.patch(url, payload);

  return response.data;
};


// ==========================================
// ADMIN TRANSACTIONS
// ==========================================

export const transactions = async (
  params: GetAdminTransactionsParams
) => {
  const response = await api.get(
    routes.dashboard.transactions,
    {
      params,
    }
  );

  return response.data;
};

export const investments = async (
  params: GetAdminInvestmentsParams,
) => {
  const response = await api.get(routes.dashboard.investments, {
    params,
  });

  return response.data;
};


// ==========================================
// ADMIN INVESTMENT PLANS
// ==========================================

// Get all investment plans
export const investmentPlans = async (
  params: GetInvestmentPlansParams
) => {
  const response = await api.get(
    routes.dashboard.investmentPlans,
    { params }
  );

  return response.data;
};

// Create investment plan
export const createInvestmentPlan = async (
  payload: CreateInvestmentPlanPayload
) => {
  const response = await api.post(
    routes.dashboard.investmentPlans,
    payload
  );

  return response.data;
};

// Update investment plan
export const updateInvestmentPlan = async (
  planId: string,
  payload: UpdateInvestmentPlanPayload
) => {
  const url = routes.dashboard.investmentPlan.replace(
    ":id",
    planId
  );

  const response = await api.patch(url, payload);

  return response.data;
};

// Activate or deactivate investment plan
export const updateInvestmentPlanStatus = async (
  planId: string,
  payload: UpdateInvestmentPlanStatusPayload
) => {
  const url = routes.dashboard.updateInvestmentPlanStatus.replace(
    ":id",
    planId
  );

  const response = await api.patch(url, payload);

  return response.data;
};

// Delete investment plan
export const deleteInvestmentPlan = async (planId: string) => {
  const url = routes.dashboard.investmentPlan.replace(
    ":id",
    planId
  );

  const response = await api.delete(url);

  return response.data;
};

// Get all referrals
export const allReferrals = async (
  params: GetAllReferralsParams
): Promise<GetAllReferralsResponse> => {
  const response = await api.get(routes.dashboard.referrals, {
    params,
  });

  return response.data;
};

// Get referral details
export const referralById = async (
  id: string
): Promise<GetReferralByIdResponse> => {
  const response = await api.get(
    `${routes.dashboard.referrals}/${id}`
  );

  return response.data;
};


// ==========================================
// ADMIN DEPOSIT WALLETS
// ==========================================

// Get all deposit wallets
export const depositWallets = async () => {
  const response = await api.get(routes.dashboard.depositWallets);

  return response.data;
};

// Create deposit wallet
export const createDepositWallet = async (
  payload: CreateDepositWalletPayload
) => {
  const response = await api.post(
    routes.dashboard.depositWallets,
    payload
  );

  return response.data;
};

// Update deposit wallet
export const updateDepositWallet = async (
  walletId: string,
  payload: UpdateDepositWalletPayload
) => {
  const url = routes.dashboard.depositWallet.replace(
    ":id",
    walletId
  );

  const response = await api.patch(url, payload);

  return response.data;
};

// Activate or deactivate deposit wallet
export const updateDepositWalletStatus = async (
  walletId: string,
  payload: UpdateDepositWalletStatusPayload
) => {
  const url = routes.dashboard.updateDepositWalletStatus.replace(
    ":id",
    walletId
  );

  const response = await api.patch(url, payload);

  return response.data;
};

// Delete deposit wallet
export const deleteDepositWallet = async (walletId: string) => {
  const url = routes.dashboard.depositWallet.replace(
    ":id",
    walletId
  );

  const response = await api.delete(url);

  return response.data;
};


// ==========================================
// ADMIN CONTACT MESSAGES
// ==========================================

// Get all contact messages
export const contactMessages = async (
  params: GetContactMessagesParams
): Promise<GetContactMessagesResponse> => {
  const response = await api.get(
    routes.dashboard.contactMessages,
    { params }
  );

  return response.data;
};

// Get contact message details
export const contactMessage = async (
  id: string
): Promise<ContactMessageDetailsResponse> => {
  const response = await api.get(
    routes.dashboard.contactMessage(id)
  );

  return response.data;
};

// Update contact message status
export const updateContactMessageStatus = async (
  id: string,
  payload: UpdateContactMessageStatusPayload
): Promise<UpdateContactMessageStatusResponse> => {
  const response = await api.patch(
    routes.dashboard.updateContactMessageStatus(id),
    payload
  );

  return response.data;
};

export const replyToContactMessage = async (
  id: string,
  payload: ReplyToContactMessagePayload
): Promise<ReplyToContactMessageResponse> => {
  const response = await api.post(
    routes.dashboard.replyToContactMessage(id),
    payload
  );

  return response.data;
};

// ==========================================
// ADMIN SEND CUSTOMER EMAIL
// ==========================================

export const sendCustomerEmail = async (
  userId: string,
  payload: SendCustomerEmailPayload
): Promise<SendCustomerEmailResponse> => {
  const response = await api.post(
    `/admin/users/${userId}/send-email`,
    payload
  );

  return response.data;
};

// ==========================================
// ADMIN WALLET FUNDING
// ==========================================

export const searchFundingCustomers = async (
  search: string
): Promise<SearchFundingCustomersResponse> => {
  const response = await api.get(
    routes.dashboard.walletFunding.customers,
    {
      params: { search },
    }
  );

  return response.data;
};

export const getWalletFundingQuote = async (
  asset: CryptoAsset,
  amountUSD: number
): Promise<WalletFundingQuoteResponse> => {
  const response = await api.get(
    routes.dashboard.walletFunding.quote,
    {
      params: { asset, amountUSD },
    }
  );

  return response.data;
};

export const fundCustomerWallet = async (
  payload: FundCustomerWalletPayload,
  idempotencyKey: string
): Promise<FundCustomerWalletResponse> => {
  const response = await api.post(
    routes.dashboard.walletFunding.fundCustomer,
    payload,
    {
      headers: {
        "Idempotency-Key": idempotencyKey,
      },
    }
  );

  return response.data;
};