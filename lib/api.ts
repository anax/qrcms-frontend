import type {
    User,
    QrCode,
    QrCodeCreateInput,
    QrCodeUpdateInput,
    AnalyticsOverview,
    DashboardSummary,
    PlanInfo,
    PaginatedResponse,
    AuthResponse,
    LoginCredentials,
    RegisterCredentials,
    UpdateProfileInput,
    ChangePasswordInput,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

class ApiClient {
    private baseUrl: string;

    constructor(baseUrl: string) {
        this.baseUrl = baseUrl;
    }

    private getToken(): string | null {
        if (typeof window === "undefined") return null;
        return localStorage.getItem("token");
    }

    private async request<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<T> {
        const token = this.getToken();
        const headers: Record<string, string> = {
            "Content-Type": "application/json",
            ...(options.headers as Record<string, string>),
        };

        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            ...options,
            headers,
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({
                message: `HTTP ${response.status}: ${response.statusText}`,
            }));
            throw new Error(error.message || "Request failed");
        }

        // Handle 204 No Content
        if (response.status === 204) {
            return {} as T;
        }

        return response.json();
    }

    // Auth endpoints
    async register(credentials: RegisterCredentials): Promise<AuthResponse> {
        return this.request<AuthResponse>("/api/auth/register", {
            method: "POST",
            body: JSON.stringify(credentials),
        });
    }

    async login(credentials: LoginCredentials): Promise<AuthResponse> {
        return this.request<AuthResponse>("/api/auth/login", {
            method: "POST",
            body: JSON.stringify(credentials),
        });
    }

    async logout(): Promise<{ message: string }> {
        return this.request<{ message: string }>("/api/auth/logout", {
            method: "POST",
        });
    }

    async getMe(): Promise<User> {
        return this.request<User>("/api/auth/me");
    }

    async updateProfile(data: UpdateProfileInput): Promise<User> {
        return this.request<User>("/api/auth/profile", {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }

    async changePassword(
        data: ChangePasswordInput
    ): Promise<{ message: string }> {
        return this.request<{ message: string }>("/api/auth/password", {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }

    // QR Code endpoints
    async getQrCodes(params?: {
        type?: "static" | "dynamic";
        name?: string;
        created_from?: string;
        created_to?: string;
        page?: number;
    }): Promise<PaginatedResponse<QrCode>> {
        const searchParams = new URLSearchParams();
        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined) {
                    searchParams.append(key, String(value));
                }
            });
        }
        const query = searchParams.toString();
        return this.request<PaginatedResponse<QrCode>>(
            `/api/qr-codes${query ? `?${query}` : ""}`
        );
    }

    async getQrCode(id: number): Promise<QrCode> {
        return this.request<QrCode>(`/api/qr-codes/${id}`);
    }

    async createQrCode(data: QrCodeCreateInput): Promise<QrCode> {
        return this.request<QrCode>("/api/qr-codes", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    async updateQrCode(id: number, data: QrCodeUpdateInput): Promise<QrCode> {
        return this.request<QrCode>(`/api/qr-codes/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }

    async deleteQrCode(id: number): Promise<{ message: string }> {
        return this.request<{ message: string }>(`/api/qr-codes/${id}`, {
            method: "DELETE",
        });
    }

    async activateQrCode(id: number): Promise<{ message: string }> {
        return this.request<{ message: string }>(`/api/qr-codes/${id}/activate`, {
            method: "POST",
        });
    }

    async deactivateQrCode(id: number): Promise<{ message: string }> {
        return this.request<{ message: string }>(
            `/api/qr-codes/${id}/deactivate`,
            {
                method: "POST",
            }
        );
    }

    // Analytics endpoints
    async getAnalytics(
        id: number,
        params?: { from?: string; to?: string }
    ): Promise<AnalyticsOverview> {
        const searchParams = new URLSearchParams();
        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined) {
                    searchParams.append(key, value);
                }
            });
        }
        const query = searchParams.toString();
        return this.request<AnalyticsOverview>(
            `/api/qr-codes/${id}/analytics${query ? `?${query}` : ""}`
        );
    }

    async exportAnalyticsCsv(
        id: number,
        params?: { from?: string; to?: string }
    ): Promise<Blob> {
        const token = this.getToken();
        const searchParams = new URLSearchParams();
        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined) {
                    searchParams.append(key, value);
                }
            });
        }
        const query = searchParams.toString();

        const response = await fetch(
            `${this.baseUrl}/api/qr-codes/${id}/analytics/export${query ? `?${query}` : ""}`,
            {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            }
        );

        if (!response.ok) {
            throw new Error("Failed to export CSV");
        }

        return response.blob();
    }

    // Dashboard endpoints
    async getDashboardSummary(): Promise<DashboardSummary> {
        return this.request<DashboardSummary>("/api/dashboard/summary");
    }

    // Upload endpoints
    async uploadLogo(file: File): Promise<{ success: boolean; url: string; cors_url?: string; filename: string }> {
        const token = this.getToken();
        const formData = new FormData();
        formData.append('image', file);

        const response = await fetch(`${this.baseUrl}/api/upload/logo`, {
            method: 'POST',
            headers: token ? { Authorization: `Bearer ${token}` } : {},
            body: formData,
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({
                message: `HTTP ${response.status}: ${response.statusText}`,
            }));
            throw new Error(error.message || 'Upload failed');
        }

        return response.json();
    }

    // Plan endpoints
    async getPlanInfo(): Promise<PlanInfo> {
        return this.request<PlanInfo>("/api/plan/me");
    }
}

// Export singleton instance
export const api = new ApiClient(API_BASE);

// Export helper for setting token
export const setAuthToken = (token: string) => {
    if (typeof window !== "undefined") {
        localStorage.setItem("token", token);
    }
};

export const clearAuthToken = () => {
    if (typeof window !== "undefined") {
        localStorage.removeItem("token");
    }
};

export const getAuthToken = (): string | null => {
    if (typeof window !== "undefined") {
        return localStorage.getItem("token");
    }
    return null;
};
