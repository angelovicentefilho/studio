import api from '@/lib/api';
import type { User, Token } from '@/lib/types';
import { z } from 'zod';

const userCreateSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  password: z.string(),
});
type UserCreate = z.infer<typeof userCreateSchema>;

const userLoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});
type UserLogin = z.infer<typeof userLoginSchema>;


class AuthService {
  async login(credentials: UserLogin): Promise<Token> {
    const { data } = await api.post<Token>('/auth/login', credentials);
    return data;
  }

  async register(userInfo: UserCreate): Promise<Token> {
    const { data } = await api.post<Token>('/auth/register', userInfo);
    // After registration, we immediately log the user in by returning the token data.
    return data;
  }

  async getCurrentUser(): Promise<User> {
    const { data } = await api.get<User>('/auth/me');
    return data;
  }

  async logout(): Promise<void> {
    // Backend doesn't have a logout endpoint as JWT is stateless.
    // In a real app, you might call a /logout endpoint to invalidate a refresh token.
    return Promise.resolve();
  }
}

export const authService = new AuthService();
