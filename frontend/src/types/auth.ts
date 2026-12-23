export type UserRole = 'admin' | 'sub_admin' | 'employee';

export interface AuthUser {
  id: number;
  name: string;
  email: string | null;
  employee_code: string | null;
  role: UserRole;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}