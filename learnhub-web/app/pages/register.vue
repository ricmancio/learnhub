<script setup lang="ts">
const authStore = useAuthStore();
const name = ref('');
const email = ref('');
const password = ref('');
const error = ref('');
const loading = ref(false);

async function handleRegister() {
  error.value = '';
  loading.value = true;
  try {
    await authStore.register(name.value, email.value, password.value);
    navigateTo('/');
  } catch (e: any) {
    error.value = e.data?.message ?? 'Registration failed. Try a different email.';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="form-card">
    <h1><i class="fas fa-user-plus"></i> Sign Up</h1>

    <div v-if="error" class="alert alert-error">{{ error }}</div>

    <form @submit.prevent="handleRegister">
      <div class="form-group">
        <label class="form-label">Name</label>
        <input v-model="name" type="text" class="form-input" placeholder="Your name" required />
      </div>

      <div class="form-group">
        <label class="form-label">Email</label>
        <input v-model="email" type="email" class="form-input" placeholder="your@email.com" required />
      </div>

      <div class="form-group">
        <label class="form-label">Password</label>
        <input v-model="password" type="password" class="form-input" placeholder="Min. 6 characters" required minlength="6" />
      </div>

      <button type="submit" class="btn btn-primary" style="width: 100%;" :disabled="loading">
        <i v-if="loading" class="fas fa-spinner fa-spin"></i>
        {{ loading ? 'Creating account...' : 'Create Account' }}
      </button>
    </form>

    <p class="text-center mt-2" style="font-size: 0.9rem;">
      Already have an account? <NuxtLink to="/login">Login</NuxtLink>
    </p>
  </div>
</template>
