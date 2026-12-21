export interface MeResponse {
  name: string;
  email: string;
}

export interface ApproveDepositPayload {
  depositId: string;
}

export interface RejectDepositPayload {
  reason: string;
}


export type CryptoAsset = "BTC" | "ETH" | "USDT" | "BNB" | "SOL";

export type DepositStatus = "Pending" | "Approved" | "Rejected";

export interface Deposit {
  id: string;
  user: string;
  email: string;
  asset: CryptoAsset;
  network: string;
  amount: string;
  usdValue: string;
  txid: string;
  walletAddress: string;
  date: string;
  status: DepositStatus;
  proofImage: string;
}

export interface DepositSummary {
  totalRequests: number;
  pending: number;
  approved: number;
  rejected: number;
  pendingValueUSD: number;
}

export interface DepositPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface GetAllDepositsResponse {
  success: boolean;
  summary: DepositSummary;
  pagination: DepositPagination;
  deposits: Deposit[];
}

export interface DepositDetailsResponse {
  success: boolean;
  deposit: Deposit & {
    amountValue: number;
    amountUSD: number;
    priceUSD: number;
    rejectionReason: string;
    reviewedAt: string | null;
    reviewedBy: {
      _id: string;
      name: string;
      email: string;
    } | null;
  };
}

export interface DepositReviewResponse {
  success: boolean;
  message: string;
  deposit: {
    id: string;
    status: "approved" | "rejected";
    rejectionReason?: string;
  };
}


// Dashboard trend
export interface DashboardTrend {
  value: string;
  direction: "up" | "down" | "neutral";
}

// Main platform statistics
export interface AdminDashboardStatistics {
  totalUsers: number;
  totalDeposits: number;
  totalWithdrawals: number;
  totalInvested: number;
  trends: {
    users: DashboardTrend;
    deposits: DashboardTrend;
    withdrawals: DashboardTrend;
    investments: DashboardTrend;
  };
}

// Pending requests
export interface PendingRequestItem {
  count: number;
  amount: number;
}

export interface PendingRequests {
  deposits: PendingRequestItem;
  withdrawals: PendingRequestItem;
}

// Investment overview
export interface InvestmentDistribution {
  plan: string;
  amount: number;
  percentage: number;
}

export interface InvestmentOverview {
  activeInvestmentCount: number;
  investedCapital: number;
  roiCredited: number;
  distribution: InvestmentDistribution[];
}

// Financial summary
export interface FinancialSummary {
  totalDeposits: number;
  totalWithdrawals: number;
  netDifference: number;
}

// Recent transactions
export interface AdminRecentTransaction {
  id: string;
  name: string;
  email: string;
  type: string;
  asset: CryptoAsset;
  amount: number;
  cryptoAmount: number;
  status: "Completed" | "Pending" | "Rejected" | "Failed";
  date: string;
}

// Recently registered users
export interface AdminRecentUser {
  id: string;
  name: string;
  email: string;
  date: string;
  status: string;
  initials: string;
}

// Complete admin dashboard response
export interface AdminDashboardResponse {
  success: boolean;
  statistics: AdminDashboardStatistics;
  pendingRequests: PendingRequests;
  investmentOverview: InvestmentOverview;
  financialSummary: FinancialSummary;
  recentTransactions: AdminRecentTransaction[];
  recentUsers: AdminRecentUser[];
}


export type AdminUserStatus = "Active" | "Inactive" | "Suspended";

// Individual registered user
export interface AdminUser {
  id: string;
  name: string;
  email: string;
  username: string;
  country: string;
  phone: string;
  joined: string;
  balance: number;
  invested: number;
  status: AdminUserStatus;
}

// Overall user statistics
export interface AdminUsersStatistics {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  suspendedUsers: number;
}

// Pagination information
export interface AdminUsersPagination {
  page: number;
  limit: number;
  totalUsers: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// Complete admin users API response
export interface GetUsersResponse {
  success: boolean;
  statistics: AdminUsersStatistics;
  pagination: AdminUsersPagination;
  users: AdminUser[];
}

// Optional query parameters for fetching users
export interface GetUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: AdminUserStatus | "All";
}



// ==========================================
// WITHDRAWALS
// ==========================================

export type WithdrawalStatus =
  | "pending"
  | "processing"
  | "completed"
  | "rejected"
  | "failed";

export interface Withdrawal {
  id: string;
  withdrawalId: string;

  user: string;
  email: string;

  asset: CryptoAsset;
  network: string;
  networkCode: string;

  destinationAddress: string;

  // Gross amount requested
  amount: number;

  // Fee deducted from gross amount
  feeAmount: number;

  // Net amount sent to the investor
  netAmount: number;

  // USD snapshots
  priceUSD: number;
  amountUSD: number;
  feeAmountUSD: number;
  netAmountUSD: number;

  status: WithdrawalStatus;

  txHash: string | null;

  rejectionReason: string;
  failureReason: string;

  reviewedBy: {
    _id: string;
    name: string;
    email: string;
  } | null;

  reviewedAt: string | null;
  completedAt: string | null;

  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface WithdrawalSummary {
  totalRequests: number;
  pending: number;
  processing: number;
  completed: number;
  rejected: number;
  failed: number;
  pendingValueUSD: number;
}

export interface WithdrawalPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface GetWithdrawalsParams {
  search?: string;
  asset?: CryptoAsset | "All";
  status?: WithdrawalStatus | "All";
  page?: number;
  limit?: number;
}

export interface GetAllWithdrawalsResponse {
  success: boolean;
  summary: WithdrawalSummary;
  pagination: WithdrawalPagination;
  withdrawals: Withdrawal[];
}

export interface WithdrawalDetailsResponse {
  success: boolean;
  withdrawal: Withdrawal & {
    userId: string | null;
  };
}

export interface WithdrawalActionResponse {
  success: boolean;
  message: string;
  withdrawal: {
    id?: string;
    withdrawalId: string;
    status: WithdrawalStatus;
    txHash?: string | null;
    completedAt?: string | null;
    refundAmount?: number;
    asset?: CryptoAsset;
    walletBalance?: number;
    walletTotalBalanceUSD?: number;
    reviewedAt?: string;
  };
}

export interface CompleteWithdrawalPayload {
  txHash: string;
}

export interface RejectWithdrawalPayload {
  reason: string;
}

export interface FailWithdrawalPayload {
  reason: string;
}



// ==========================================
// ADMIN TRANSACTIONS
// ==========================================

export type AdminTransactionType =
  | "deposit"
  | "withdrawal"
  | "investment"
  | "roi"
  | "principal_return"
  | "referral_reward";

export type AdminTransactionStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed"
  | "rejected";

export interface AdminTransactionUser {
  id: string;
  name: string;
  email: string;
  username: string;
}

export interface AdminTransaction {
  id: string;
  transactionId: string;

  user: AdminTransactionUser | null;

  type: AdminTransactionType;
  asset: CryptoAsset | null;

  amount: number;
  amountUSD: number;

  network: string;
  txHash: string;

  status: AdminTransactionStatus;
  description: string;

  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminTransactionsStatistics {
  totalTransactions: number;
  pendingTransactions: number;
  completedDepositsUSD: number;
  completedWithdrawalsUSD: number;
  completedInternalCreditsUSD: number;
}

export interface AdminTransactionsPagination {
  page: number;
  limit: number;
  totalTransactions: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface GetAdminTransactionsParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: AdminTransactionType | "All";
  status?: AdminTransactionStatus | "All";
  asset?: CryptoAsset | "All";
}

export interface GetAdminTransactionsResponse {
  success: boolean;
  statistics: AdminTransactionsStatistics;
  pagination: AdminTransactionsPagination;
  transactions: AdminTransaction[];
}

export type AdminInvestmentStatus =
  | "active"
  | "completed"
  | "cancelled";

export interface AdminInvestmentUser {
  id: string;
  name: string;
  email: string;
  username: string;
}

export interface AdminInvestmentPlan {
  id: string;
  name: string;
}

export interface AdminInvestment {
  id: string;
  investmentId: string;
  user: AdminInvestmentUser | null;
  plan: AdminInvestmentPlan | null;
  asset: CryptoAsset;
  amount: number;
  amountUSD: number;
  priceUSD: number;
  roiRate: number;
  roiEarned: number;
  projectedROI: number;
  durationDays: number;
  startDate: string;
  maturityDate: string;
  status: AdminInvestmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AdminInvestmentsStatistics {
  totalInvestments: number;
  activeInvestments: number;
  completedInvestments: number;
  cancelledInvestments: number;
  activeInvestedUSD: number;
  totalRoiEarnedUSD: number;
}

export interface AdminInvestmentsFilters {
  plans: AdminInvestmentPlan[];
}

export interface AdminInvestmentsPagination {
  page: number;
  limit: number;
  totalInvestments: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface GetAdminInvestmentsParams {
  page?: number;
  limit?: number;
  search?: string;
  plan?: string | "All";
  asset?: CryptoAsset | "All";
  status?: AdminInvestmentStatus | "All";
}

export interface GetAdminInvestmentsResponse {
  success: boolean;
  statistics: AdminInvestmentsStatistics;
  filters: AdminInvestmentsFilters;
  pagination: AdminInvestmentsPagination;
  investments: AdminInvestment[];
}

// ==========================================
// ADMIN INVESTMENT PLANS
// ==========================================

export type InvestmentPlanStatus = "active" | "inactive";

export interface InvestmentPlan {
  id: string;
  name: string;
  description: string;
  minInvestment: number;
  maxInvestment: number;
  dailyRoi: number;
  durationDays: number;
  features: string[];
  featured: boolean;
  status: InvestmentPlanStatus;
  createdAt: string;
  updatedAt: string;
}

export interface InvestmentPlanStatistics {
  totalPlans: number;
  activePlans: number;
  inactivePlans: number;
  featuredPlans: number;
}

export interface InvestmentPlansPagination {
  page: number;
  limit: number;
  totalPlans: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface GetInvestmentPlansParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: InvestmentPlanStatus | "All";
}

export interface GetInvestmentPlansResponse {
  success: boolean;
  statistics: InvestmentPlanStatistics;
  pagination: InvestmentPlansPagination;
  plans: InvestmentPlan[];
}

export interface CreateInvestmentPlanPayload {
  name?: string;
  description: string;
  minInvestment: number;
  maxInvestment?: number | null;
  dailyRoi: number;
  durationDays: number;
  features: string[];
  featured: boolean;
  status?: "active" | "inactive"; 
}

export type UpdateInvestmentPlanPayload =
  Partial<CreateInvestmentPlanPayload>;

export interface InvestmentPlanResponse {
  success: boolean;
  message: string;
  plan: InvestmentPlan;
}

export interface UpdateInvestmentPlanStatusPayload {
  status: InvestmentPlanStatus;
}

export interface UpdateInvestmentPlanStatusResponse {
  success: boolean;
  message: string;
  plan: {
    id: string;
    name: string;
    status: InvestmentPlanStatus;
  };
}

export interface DeleteInvestmentPlanResponse {
  success: boolean;
  message: string;
}

export type ReferralStatus = "pending" | "rewarded";

export interface ReferralUser {
  _id: string;
  name: string;
  email: string;
}

export interface ReferralDeposit {
  _id: string;
  depositId: string;
  amount: number;
  asset: string;
  amountUSD: number;
  status: string;
  network?: string;
  txHash?: string;
  createdAt: string;
  reviewedAt?: string;
}

export interface ReferralTransaction {
  _id: string;
  transactionId: string;
  type: string;
  amount: number;
  asset: string;
  amountUSD: number;
  status: string;
  description?: string;
  completedAt?: string;
  createdAt?: string;
}

export interface Referral {
  _id: string;
  referrer: ReferralUser;
  referredUser: ReferralUser;
  referralCode: string;
  status: ReferralStatus;
  qualifyingDeposit: ReferralDeposit | null;
  rewardAmount: number | null;
  rewardAsset: "USDT";
  rewardAmountUSD: number | null;
  rewardTransaction: ReferralTransaction | null;
  rewardedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GetAllReferralsParams {
  search?: string;
  status?: "All" | ReferralStatus;
  page?: number;
  limit?: number;
}

export interface ReferralSummary {
  totalReferrals: number;
  pendingReferrals: number;
  rewardedReferrals: number;
  totalRewardsUSDT: number;
  totalRewardsUSD: number;
}

export interface ReferralPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface GetAllReferralsResponse {
  success: boolean;
  summary: ReferralSummary;
  pagination: ReferralPagination;
  referrals: Referral[];
}

export interface GetReferralByIdResponse {
  success: boolean;
  referral: Referral;
}

// ==========================================
// ADMIN DEPOSIT WALLETS
// ==========================================

export type DepositWalletAsset = "BTC" | "ETH" | "SOL" | "BNB" | "USDT";

export type DepositWalletNetwork =
  | "bitcoin"
  | "ethereum"
  | "solana"
  | "bep20"
  | "trc20"
  | "erc20";

export interface DepositWallet {
  _id: string;
  asset: DepositWalletAsset;
  network: DepositWalletNetwork;
  address: string;
  label: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GetDepositWalletsResponse {
  success: boolean;
  count: number;
  wallets: DepositWallet[];
}

export interface CreateDepositWalletPayload {
  asset: DepositWalletAsset;
  network: DepositWalletNetwork;
  address: string;
  label?: string;
}

export type UpdateDepositWalletPayload =
  Partial<CreateDepositWalletPayload>;

export interface UpdateDepositWalletStatusPayload {
  isActive: boolean;
}

export interface DepositWalletResponse {
  success: boolean;
  message: string;
  wallet: DepositWallet;
}

export interface DeleteDepositWalletResponse {
  success: boolean;
  message: string;
}


// ==========================================
// ADMIN CONTACT MESSAGES
// ==========================================

export type ContactMessageStatus =
  | "new"
  | "read"
  | "replied"
  | "closed";

export type ContactEnquiryType =
  | "General Enquiry"
  | "Account Assistance"
  | "Deposit Support"
  | "Withdrawal Support"
  | "Investment Enquiry"
  | "Technical Issue"
  | "Other";

export type ContactEmailStatus = "pending" | "sent" | "failed";

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  enquiryType: ContactEnquiryType;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  adminEmailStatus: ContactEmailStatus;
  customerEmailStatus: ContactEmailStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ContactMessagesStatistics {
  totalMessages: number;
  newMessages: number;
  readMessages: number;
  repliedMessages: number;
  closedMessages: number;
}

export interface ContactMessagesPagination {
  page: number;
  limit: number;
  totalMessages: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface GetContactMessagesParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: ContactMessageStatus | "All";
  enquiryType?: ContactEnquiryType | "All";
}

export interface GetContactMessagesResponse {
  success: boolean;
  statistics: ContactMessagesStatistics;
  pagination: ContactMessagesPagination;
  messages: ContactMessage[];
}

export interface ContactMessageDetailsResponse {
  success: boolean;
  message: ContactMessage & {
    adminEmailId: string | null;
    customerEmailId: string | null;
  };
}

export interface UpdateContactMessageStatusPayload {
  status: ContactMessageStatus;
}

export interface UpdateContactMessageStatusResponse {
  success: boolean;
  message: string;
  contactMessage: {
    id: string;
    status: ContactMessageStatus;
    updatedAt: string;
  };
}

export interface ReplyToContactMessagePayload {
  message: string;
}

export interface ReplyToContactMessageResponse {
  success: boolean;
  message: string;
  contactMessage: {
    id: string;
    status: ContactMessageStatus;
    adminReply: {
      subject: string;
      message: string;
      sentAt: string;
      emailId: string | null;
    };
    updatedAt: string;
  };
}

// ==========================================
// ADMIN SEND CUSTOMER EMAIL
// ==========================================

export interface SendCustomerEmailPayload {
  subject: string;
  message: string;
}

export interface SendCustomerEmailResponse {
  success: boolean;
  message: string;
  email: {
    recipient: string;
    subject: string;
    emailId: string;
  };
}
// ==========================================
// ADMIN WALLET FUNDING
// ==========================================

export interface FundingCustomer {
  id: string;
  name: string;
  email: string;
}

export interface SearchFundingCustomersResponse {
  success: boolean;
  customers: FundingCustomer[];
}

export interface WalletFundingQuote {
  asset: CryptoAsset;
  amountUSD: number;
  priceUSD: number;
  cryptoAmount: number;
}

export interface WalletFundingQuoteResponse {
  success: boolean;
  quote: WalletFundingQuote;
  fetchedAt: number | string;
}

export interface FundCustomerWalletPayload {
  userId: string;
  asset: CryptoAsset;
  amountUSD: number;
  description?: string;
}

export interface FundingResult {
  transactionId: string;
  asset: CryptoAsset;
  amount: number;
  amountUSD: number;
  priceUSD: number;
  assetBalance: number;
  assetValueUSD: number;
  totalBalanceUSD: number;
}

export interface FundCustomerWalletResponse {
  success: boolean;
  message: string;
  duplicate: boolean;
  funding: FundingResult;
  marketPricesFetchedAt?: number | string;
}