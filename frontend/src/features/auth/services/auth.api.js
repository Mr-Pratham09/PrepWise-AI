import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:3000",
    withCredentials: true
});

export async function register({ name, username, email, password }) {

    const response = await api.post("/api/auth/register", {
        name, username, email, password
    });

    return response.data;

}

export async function login({ identifier, password }) {

    const response = await api.post("/api/auth/login", {
        identifier, password
    });

    return response.data;

}

export async function logout() {

    try {
        const response = await api.get("/api/auth/logout");

        return response.data;

    } catch (err) {
        console.log(err);
    }

}

export async function getMe() {
    const response = await api.get("/api/auth/get-me");

    return response.data;

}