import api from "../../api/axios";
import routes from "../routes";
import type{ loginPayload, forgotPasswordPayload, resetPasswordPayload } from "./types";

export const login = async (payload: loginPayload) => {
    const response = await api.post(
        routes.auth.login, payload
    );

    return response?.data;
}

export const logout = async () => {
    const response = await api.post(
        routes.auth.logout
    );

    return response?.data;
}

export const forgotPassword = async (payload: forgotPasswordPayload) => {
    const response = await api.post(
        routes.auth.forgotPassword,
        payload
    );

    return response?.data;
};

export const resetPassword = async (payload: resetPasswordPayload) => {
    const { token, ...data } = payload;

    const response = await api.post(
        routes.auth.resetPassword(token),
        data
    );

    return response?.data;
};