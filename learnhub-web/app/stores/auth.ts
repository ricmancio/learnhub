interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    token: null,
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    isAdmin: (state) => state.user?.role === 'admin',
    userName: (state) => state.user?.name ?? '',
  },

  actions: {
    async login(email: string, password: string) {
      const config = useRuntimeConfig();
      const data = await $fetch<{ accessToken: string; user: User }>(
        `${config.public.apiUrl}/auth/login`,
        {
          method: 'POST',
          body: { email, password },
        },
      );

      this.token = data.accessToken;
      this.user = data.user;
      localStorage.setItem('token', data.accessToken);
    },

    async register(name: string, email: string, password: string) {
      const config = useRuntimeConfig();
      const data = await $fetch<{ accessToken: string; user: User }>(
        `${config.public.apiUrl}/auth/register`,
        {
          method: 'POST',
          body: { name, email, password },
        },
      );

      this.token = data.accessToken;
      this.user = data.user;
      localStorage.setItem('token', data.accessToken);
    },

    async fetchProfile() {
      const config = useRuntimeConfig();
      try {
        const user = await $fetch<User>(`${config.public.apiUrl}/auth/me`, {
          headers: { Authorization: `Bearer ${this.token}` },
        });
        this.user = user;
      } catch {
        this.logout();
      }
    },

    initFromStorage() {
      if (import.meta.client) {
        const token = localStorage.getItem('token');
        if (token) {
          this.token = token;
          this.fetchProfile();
        }
      }
    },

    logout() {
      this.user = null;
      this.token = null;
      if (import.meta.client) {
        localStorage.removeItem('token');
      }
      navigateTo('/');
    },
  },
});
