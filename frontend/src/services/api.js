import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

const api = axios.create({ baseURL: API });

export const verifyAadhaar = (name, aadhaar) =>
  api.post("/verify-aadhaar", { name, aadhaar }).then((r) => r.data);

export const getCandidates = () => api.get("/candidates").then((r) => r.data);
export const addCandidate = (payload) => api.post("/candidates", payload).then((r) => r.data);
export const updateCandidate = (id, payload) =>
  api.put(`/candidates/${id}`, payload).then((r) => r.data);
export const deleteCandidate = (id) => api.delete(`/candidates/${id}`).then((r) => r.data);

export const castVote = (aadhaar, candidate_id) =>
  api.post("/vote", { aadhaar, candidate_id }).then((r) => r.data);

export const getResults = () => api.get("/results").then((r) => r.data);
export const getBlockchain = () => api.get("/blockchain").then((r) => r.data);
export const validateChain = () => api.get("/validate").then((r) => r.data);
export const tamperDemo = () => api.post("/blockchain/tamper-demo").then((r) => r.data);
export const getStats = () => api.get("/stats").then((r) => r.data);

export const adminLogin = (username, password) =>
  api.post("/admin/login", { username, password }).then((r) => r.data);

export default api;
