const routes = {
    auth: {
        login: '/admin/login',
        logout: '/admin/logout',
        forgotPassword: '/admin/forgot-password', 
        resetPassword: (token: string) =>`/admin/reset-password/${encodeURIComponent(token)}`,
    },

    dashboard: {
        me: '/admin/me',
        users: '/admin/users',

        deposits: '/admin/deposits',
        deposit: '/admin/deposits/:id',
        approveDeposit: '/admin/deposits/:id/approve',
        rejectDeposit: '/admin/deposits/:id/reject',

        withdrawals: "/admin/withdrawals",
        withdrawal: "/admin/withdrawals/:id",
        processWithdrawal: "/admin/withdrawals/:id/process",
        completeWithdrawal: "/admin/withdrawals/:id/complete",
        rejectWithdrawal: "/admin/withdrawals/:id/reject",
        failWithdrawal: "/admin/withdrawals/:id/fail",

        transactions: "/admin/transactions",
        investments: "/admin/investments",

        investmentPlans: "/admin/investment-plans",
        investmentPlan: "/admin/investment-plans/:id",
        updateInvestmentPlanStatus: "/admin/investment-plans/:id/status",

        referrals: "/admin/referrals",

        depositWallets: "/admin/deposit-wallets",
        depositWallet: "/admin/deposit-wallets/:id",
        updateDepositWalletStatus: "/admin/deposit-wallets/:id/status",

        contactMessages: "/admin/contact-messages",
        contactMessage: (id: string) => `/admin/contact-messages/${encodeURIComponent(id)}`,
        updateContactMessageStatus: (id: string) => `/admin/contact-messages/${encodeURIComponent(id)}/status`,

        replyToContactMessage: (id: string) => `/admin/contact-messages/${encodeURIComponent(id)}/reply`,

        walletFunding: {
            customers: "/admin/wallet-funding/customers",
            fundCustomer: "/admin/wallet-funding",
            quote: "/admin/wallet-funding/quote",
        },

        dashboard: '/admin/dashboard',
        
    }
}

export default routes;