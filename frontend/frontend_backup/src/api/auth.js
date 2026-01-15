import { api } from "./client";

export async function registerApi(payload) {
  const { data } = await api.post("/auth/register", payload);
  return data;
}

export async function loginApi(payload) {
  const { data } = await api.post("/auth/login", payload);
  return data;
}
