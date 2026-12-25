export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'STUDENT';
export type WebAdminRole = 'SUPER_ADMIN' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'DISABLED';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: Role;
  status: UserStatus;
  facultyId: string | null;
  departmentId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthTokensResponse {
  accessToken: string;
  user: AuthUser;
}

export interface Faculty {
  id: string;
  name: string;
}
