import { CurrentUser } from "./currentUser-dtos";

export interface AuthResponse {
  accessToken: string;
  user: CurrentUser;
}