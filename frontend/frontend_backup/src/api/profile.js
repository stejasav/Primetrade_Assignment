import { api } from "./client";

export async function fetchProfileApi() {
  const { data } = await api.get("/me");
  return data;
}

export async function updateProfileApi(payload) {
  return payload;
}
