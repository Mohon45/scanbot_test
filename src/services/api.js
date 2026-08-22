import axios from "axios";
import { BACKEND_URL } from "../config";

const api = axios.create({
    baseURL: import.meta.env.PROD ? `${BACKEND_URL}/api` : "/api",
    headers: { "Content-Type": "application/json" },
});

export const createOrGetUser = (username) =>
    api.post("/users", { username }).then((r) => r.data.data);

export const getActiveDrops = () => api.get("/drops").then((r) => r.data.data);

export const createReservation = (drop_id, user_id) =>
    api.post("/reservations", { drop_id, user_id }).then((r) => r.data.data);

export const getUserReservations = (userId) =>
    api.get(`/reservations/user/${userId}`).then((r) => r.data.data);

export const completePurchase = (reservation_id, user_id) =>
    api
        .post("/purchases", { reservation_id, user_id })
        .then((r) => r.data.data);

export const createDrop = (data) =>
    api.post("/drops", data).then((r) => r.data.data);

export const getUserPurchases = (userId) =>
    api.get(`/purchases/user/${userId}`).then((r) => r.data.data);
