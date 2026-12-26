import { request } from './request';

export interface User {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_authenticated: true;
  profile: {
    streak: number;
    quizzes_completed: number;
    total_score: number;
  };
}

export interface LeaderBoardEntry {
  username: string;
  first_name: string;
  last_name: string;
  total_score: number;
  streak: number;
  quizzes_completed: number;
}

export interface RegisterRequest {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  confirm_password: string;
}

class AuthApi {
  static checkAuth() {
    return request<User | { is_authenticated: false }>('account/is_authenticated/');
  }

  static login(email: string, password: string) {
    return request('account/login/', {
      method: 'POST',
      body: { email, password },
      // A 401 here means wrong email/password, not an expired session.
      notifyIfUnauthorized: false,
    });
  }

  static logout() {
    return request('account/logout/', { method: 'POST' });
  }

  static register(details: RegisterRequest) {
    return request('account/register/', { method: 'POST', body: details });
  }

  static getLeaderBoard() {
    return request<{ leaderboard: LeaderBoardEntry[] }>('account/leaderboard/');
  }
}

export default AuthApi;
