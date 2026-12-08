export interface AuthenticatedUser {
  id: string;
  email: string;
  displayName: string;
  mustChangePassword: boolean;
}

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
}
