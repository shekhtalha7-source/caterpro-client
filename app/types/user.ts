export type UserRole = "customer" | "cateringManager" | "admin";

export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  role: UserRole;
  isApproved: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}