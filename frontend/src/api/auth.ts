import api from "./axios";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export const registerRequest = async (name: string, email: string, password: string) => {
  const res = await api.post<AuthResponse>("/auth/register", { name, email, password });
  return res.data;
};

export const loginRequest = async (email: string, password: string) => {
  const res = await api.post<AuthResponse>("/auth/login", { email, password });
  return res.data;
};
