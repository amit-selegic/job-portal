export interface User {
  id?:       number;
  name:      string;
  email:     string;
  password?: string;  // only used during signup/login
}

export interface AuthResponse {
  user:  User;
  token: string;
}
