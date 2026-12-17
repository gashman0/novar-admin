export interface loginPayload{
    email: string;
    password: string;
}

export interface forgotPasswordPayload {
    email: string;
}

export interface forgotPasswordResponse {
    message: string;
}

export interface resetPasswordPayload {
    token: string;
    password: string;
    confirmPassword: string;
}

export interface resetPasswordResponse {
    message: string;
}