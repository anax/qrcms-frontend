// User types
export interface User {
  id: number;
  name: string;
  email: string;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
  roles?: Role[];
}

export interface Role {
  id: number;
  name: string;
  guard_name: string;
}

// QR Code types
export interface QrCode {
  id: number;
  user_id: number;
  name: string;
  short_code: string | null;
  type: "static" | "dynamic";
  target_url: string;
  is_active: boolean;
  foreground_color: string | null;
  background_color: string | null;
  logo_url: string | null;
  // design options
  dot_style?: "square" | "dots" | "rounded" | "classy" | "extra-rounded" | null;
  corner_square_style?: "square" | "dot" | "extra-rounded" | null;
  corner_dot_style?: "square" | "dot" | null;
  frame_style?: "none" | "banner" | "box" | "balloon" | "circular" | null;
  frame_text?: string | null;
  total_scans: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface QrCodeCreateInput {
  name: string;
  target_url: string;
  type: "static" | "dynamic";
  foreground_color?: string;
  background_color?: string;
  logo_url?: string;
  // design options
  dot_style?: "square" | "dots" | "rounded" | "classy" | "extra-rounded";
  corner_square_style?: "square" | "dot" | "extra-rounded";
  corner_dot_style?: "square" | "dot";
  frame_style?: "none" | "banner" | "box" | "balloon" | "circular";
  frame_text?: string;
}

export interface QrCodeUpdateInput {
  name?: string;
  target_url?: string;
  foreground_color?: string;
  background_color?: string;
  logo_url?: string;
  // design options
  dot_style?: "square" | "dots" | "rounded" | "classy" | "extra-rounded";
  corner_square_style?: "square" | "dot" | "extra-rounded";
  corner_dot_style?: "square" | "dot";
  frame_style?: "none" | "banner" | "box" | "balloon" | "circular";
  frame_text?: string;
}

// Analytics types
export interface QrClick {
  id: number;
  qr_code_id: number;
  scanned_at: string;
  ip_address: string;
  user_agent: string;
  os: string | null;
  browser: string | null;
  device_type: "mobile" | "tablet" | "desktop" | "other" | null;
  country: string | null;
  city: string | null;
  created_at: string;
  updated_at: string;
}

export interface TimeSeriesData {
  date: string;
  scans: number;
}

export interface CountryData {
  country: string;
  scans: number;
}

export interface DeviceData {
  device_type: string;
  scans: number;
}

export interface AnalyticsOverview {
  time_series: TimeSeriesData[];
  top_countries: CountryData[];
  device_breakdown: DeviceData[];
}

// Dashboard types
export interface DashboardSummary {
  total_scans_all_time: number;
  active_dynamic_codes: number;
}

// Plan types
export interface Plan {
  name: string;
  max_active_dynamic: number;
  price_usdt: number;
}

export interface PlanInfo {
  current_plan: string | null;
  plans: Record<string, Plan>;
}

// API Response types
export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}

// Auth types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface UpdateProfileInput {
  name: string;
}

export interface ChangePasswordInput {
  current_password: string;
  password: string;
  password_confirmation: string;
}
