import { useNavigate } from "react-router-dom";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import type{ loginPayload, forgotPasswordPayload, resetPasswordPayload } from "./types";
import { login, logout, forgotPassword, resetPassword } from ".";
import { AxiosError } from "axios";
import queryKeys from "../query-keys";

export const useLogin = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    return useMutation<
        unknown,
        AxiosError<{message: string}>,
        loginPayload
    >({
        mutationFn: (payload: loginPayload) => login(payload),
        onSuccess: async () => {
            await queryClient.refetchQueries({
                queryKey: [queryKeys.users.getMe],
            });

            navigate('/dashboard');
        },
    });
};

export const useLogout = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation<
    unknown,
    AxiosError<{ message: string }>,
    void
  >({
    mutationFn: () => logout(),

    onSuccess: () => {
      queryClient.setQueryData(
        [queryKeys.users.getMe],
        null
      );

      navigate("/");
    },
  });
};

export const useForgotPassword = () => {
    return useMutation<
        { message: string },
        AxiosError<{ message: string }>,
        forgotPasswordPayload
    >({
        mutationFn: (payload) => forgotPassword(payload),
    });
};

export const useResetPassword = () => {
    return useMutation<
        { message: string },
        AxiosError<{ message: string }>,
        resetPasswordPayload
    >({
        mutationFn: (payload) => resetPassword(payload),
    });
};