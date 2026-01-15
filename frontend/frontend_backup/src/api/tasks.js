import axios from "axios";

const API = process.env.REACT_APP_API_BASE_URL || "http://localhost:4000";

function authHeader() {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
}

export async function listTasksApi() {
  const { data } = await axios.get(`${API}/tasks`, { headers: authHeader() });
  return data;
}

export async function createTaskApi(payload) {
  const { data } = await axios.post(`${API}/tasks`, payload, {
    headers: authHeader(),
  });
  return data;
}

export async function updateTaskApi(id, payload) {
  const { data } = await axios.patch(`${API}/tasks/${id}`, payload, {
    headers: authHeader(),
  });
  return data;
}

export async function deleteTaskApi(id) {
  const { data } = await axios.delete(`${API}/tasks/${id}`, {
    headers: authHeader(),
  });
  return data;
}
