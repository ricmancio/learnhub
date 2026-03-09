<script setup lang="ts">
const authStore = useAuthStore();
const email = ref('');
const password = ref('');
const error = ref('');
const loading = ref(false);

async function handleLogin() {
  error.value = '';
  loading.value = true;
  try {
    await authStore.login(email.value, password.value);
    navigateTo('/');
  } catch (e: any) {
    error.value = e.data?.message ?? 'Invalid email or password';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="form-card">
    <h1><i class="fas fa-sign-in-alt"></i> Login</h1>

    <div v-if="error" class="alert alert-error">{{ error }}</div>

    <form @submit.prevent="handleLogin">
      <div class="form-group">
        <label class="form-label">Email</label>
        <input v-model="email" type="email" class="form-input" placeholder="your@email.com" required />
      </div>

      <div class="form-group">
        <label class="form-label">Password</label>
        <input v-model="password" type="password" class="form-input" placeholder="Your password" required />
      </div>

      <button type="submit" class="btn btn-primary" style="width: 100%;" :disabled="loading">
        <i v-if="loading" class="fas fa-spinner fa-spin"></i>
        {{ loading ? 'Logging in...' : 'Login' }}
      </button>
    </form>

    <p class="text-center mt-2" style="font-size: 0.9rem;">
      Don't have an account? <NuxtLink to="/register">Sign up</NuxtLink>
    </p>

    <div class="mt-2" style="background: var(--bg); padding: 12px; border-radius: var(--radius); font-size: 0.8rem; color: var(--text-light);">
      <strong>Demo accounts:</strong><br />
      Admin: admin@learnhub.com / admin123<br />
      Student: student@learnhub.com / student123
    </div>
  </div>
</template>
