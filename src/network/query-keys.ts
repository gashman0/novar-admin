const queryKeys = {
    users: {
        getMe: ['me', 'getMe'] as const,
        getUsers: ['users', 'getUsers'] as const,
        getDeposits: ['deposits', 'getDeposits'] as const,
        getDepositDetail: ['depositDetail', 'getDepositDetail'] as const,

        getWithdrawals: ["withdrawals", "getWithdrawals"] as const,
        getWithdrawalDetail: ["withdrawalDetail", "getWithdrawalDetail"] as const,

        getAllTransactions: ["transactions", "getAllTransactions"] as const,
        getAllInvestments: ["investments", "getAllInvestments"] as const,

        getInvestmentPlans: ["investmentPlans", "getInvestmentPlans"] as const,

        getAllReferrals: ["referrals", "getAllReferrals"] as const,
        getReferralById: ["referrals", "getReferralById"] as const,

        getDepositWallets: ["depositWallets", "getDepositWallets"] as const,


        getContactMessages: ["contactMessages", "getContactMessages"] as const,
        getContactMessage: ["contactMessage", "getContactMessage"] as const,

        getFundingCustomers: ["walletFunding", "getFundingCustomers"] as const,
        getWalletFundingQuote: ["walletFunding", "getWalletFundingQuote"] as const,


        getAdminDashboard: ['adminDashboard', 'getAdminDashboard'] as const,
    },
}

export default queryKeys;