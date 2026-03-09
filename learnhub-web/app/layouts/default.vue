<script setup lang="ts">
const authStore = useAuthStore();

onMounted(() => {
  authStore.initFromStorage();
});
</script>

<template>
  <div>
    <nav class="navbar">
      <div class="container">
        <NuxtLink to="/" class="navbar-brand">
          <i class="fas fa-graduation-cap"></i>
          LearnHub
        </NuxtLink>

        <ul class="navbar-nav">
          <li><NuxtLink to="/">Courses</NuxtLink></li>
          <template v-if="authStore.isLoggedIn">
            <li class="navbar-user">
              <i class="fas fa-user-circle"></i>
              {{ authStore.userName }}
            </li>
            <li>
              <button class="btn btn-sm btn-outline" style="color: white; border-color: rgba(255,255,255,0.4);" @click="authStore.logout()">
                Logout
              </button>
            </li>
          </template>
          <template v-else>
            <li><NuxtLink to="/login">Login</NuxtLink></li>
            <li><NuxtLink to="/register" class="btn btn-sm btn-primary">Sign Up</NuxtLink></li>
          </template>
        </ul>
      </div>
    </nav>

    <slot />
  </div>
</template>
