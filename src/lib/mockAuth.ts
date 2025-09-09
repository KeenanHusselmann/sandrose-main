// Mock authentication service for local development
// This simulates Supabase auth when the full stack isn't available

interface User {
  id: string;
  email: string;
  user_metadata: {
    full_name: string;
    role: 'admin' | 'staff';
  };
}

interface AuthResponse {
  data: {
    user: User | null;
    session: {
      user: User;
      access_token: string;
    } | null;
  };
  error: any;
}

// Mock users database
const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@sandrose.com',
    user_metadata: {
      full_name: 'Admin User',
      role: 'admin'
    }
  },
  {
    id: '2',
    email: 'staff@sandrose.com',
    user_metadata: {
      full_name: 'Staff Member',
      role: 'staff'
    }
  }
];

// Mock passwords (in real app, these would be hashed)
const mockPasswords: Record<string, string> = {
  'admin@sandrose.com': 'admin123',
  'staff@sandrose.com': 'staff123'
};

class MockAuthService {
  private currentUser: User | null = null;
  private session: any = null;

  async signInWithPassword(email: string, password: string): Promise<AuthResponse> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const user = mockUsers.find(u => u.email === email);
    const validPassword = mockPasswords[email] === password;

    if (!user || !validPassword) {
      return {
        data: { user: null, session: null },
        error: { message: 'Invalid login credentials' }
      };
    }

    this.currentUser = user;
    this.session = {
      user,
      access_token: 'mock-jwt-token'
    };

    // Store in localStorage for persistence
    localStorage.setItem('mock-auth-user', JSON.stringify(user));
    localStorage.setItem('mock-auth-session', JSON.stringify(this.session));

    return {
      data: {
        user,
        session: this.session
      },
      error: null
    };
  }

  async signUp(email: string, password: string, options?: { data?: any }): Promise<AuthResponse> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Check if user already exists
    if (mockUsers.find(u => u.email === email)) {
      return {
        data: { user: null, session: null },
        error: { message: 'User already registered' }
      };
    }

    // Create new user
    const newUser: User = {
      id: Date.now().toString(),
      email,
      user_metadata: {
        full_name: options?.data?.full_name || email.split('@')[0],
        role: options?.data?.role || 'staff'
      }
    };

    mockUsers.push(newUser);
    mockPasswords[email] = password;

    this.currentUser = newUser;
    this.session = {
      user: newUser,
      access_token: 'mock-jwt-token'
    };

    // Store in localStorage
    localStorage.setItem('mock-auth-user', JSON.stringify(newUser));
    localStorage.setItem('mock-auth-session', JSON.stringify(this.session));

    return {
      data: {
        user: newUser,
        session: this.session
      },
      error: null
    };
  }

  async signOut(): Promise<{ error: any }> {
    this.currentUser = null;
    this.session = null;
    localStorage.removeItem('mock-auth-user');
    localStorage.removeItem('mock-auth-session');
    return { error: null };
  }

  async getUser(): Promise<{ data: { user: User | null }, error: any }> {
    // Try to restore from localStorage
    const storedUser = localStorage.getItem('mock-auth-user');
    if (storedUser && !this.currentUser) {
      this.currentUser = JSON.parse(storedUser);
    }

    return {
      data: { user: this.currentUser },
      error: null
    };
  }

  async getSession(): Promise<{ data: { session: any }, error: any }> {
    // Try to restore from localStorage
    const storedSession = localStorage.getItem('mock-auth-session');
    if (storedSession && !this.session) {
      this.session = JSON.parse(storedSession);
    }

    return {
      data: { session: this.session },
      error: null
    };
  }

  // Auth state change listeners
  private listeners: ((event: string, session: any) => void)[] = [];

  onAuthStateChange(callback: (event: string, session: any) => void) {
    this.listeners.push(callback);
    
    // Return unsubscribe function
    return {
      data: {
        subscription: {
          unsubscribe: () => {
            const index = this.listeners.indexOf(callback);
            if (index > -1) {
              this.listeners.splice(index, 1);
            }
          }
        }
      }
    };
  }

  private notifyListeners(event: string, session: any) {
    this.listeners.forEach(callback => callback(event, session));
  }
}

export const mockAuthService = new MockAuthService();

// Create a mock supabase auth object that matches the real API
export const createMockSupabaseAuth = () => ({
  signInWithPassword: mockAuthService.signInWithPassword.bind(mockAuthService),
  signUp: mockAuthService.signUp.bind(mockAuthService),
  signOut: mockAuthService.signOut.bind(mockAuthService),
  getUser: mockAuthService.getUser.bind(mockAuthService),
  getSession: mockAuthService.getSession.bind(mockAuthService),
  onAuthStateChange: mockAuthService.onAuthStateChange.bind(mockAuthService)
});
