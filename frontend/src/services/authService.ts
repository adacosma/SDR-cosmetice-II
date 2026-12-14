
const API_URL = import.meta.env.VITE_API_URL;

export interface RegisterData {
    username: string;
    email: string;
    password: string;
    skinType: string;
}

export interface LoginData {
    email: string;
    password: string;
}

export interface AuthResponse {
    userId: number;
    username: string;
    email: string;
    skinType: string;
    token: string;
}

export async function register(data: RegisterData): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Registration failed.");
    }

    return response.json();
}

export async function login(data: LoginData): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Invalid email or password.");
    }

    const user: AuthResponse = await response.json();

    localStorage.setItem("skinmatch_user_id", String(user.userId));
    localStorage.setItem("skinmatch_username", user.username);
    localStorage.setItem("skinmatch_token", user.token);

    return user;
}

export function logout() {
    localStorage.removeItem("skinmatch_user_id");
    localStorage.removeItem("skinmatch_username");
}
