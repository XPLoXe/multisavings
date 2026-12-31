<template>
  <UIcon v-if="loading" name="i-lucide-loader-circle" class="size-5 animate-spin" aria-label="Loading" />

  <UDropdownMenu v-else-if="user" :items="menuItems" :content="{ align: 'end' }">
    <UButton
      :avatar="{ src: user.photoURL || undefined, alt: userName }"
      color="neutral"
      variant="ghost"
      square
      :aria-label="`Account menu for ${userName}`"
    />
  </UDropdownMenu>

  <!-- On phones only the icon shows. It is the only way to sign in, so it is
       never hidden. -->
  <UButton
    v-else
    icon="i-lucide-log-in"
    color="neutral"
    variant="outline"
    :loading="signingIn"
    :aria-label="signInLabel"
    @click="signInWithGoogle()"
  >
    <span class="max-sm:hidden">{{ signInLabel }}</span>
  </UButton>
</template>

<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui';
import { usePeriodStore } from '~/stores/periods';

const { user, loading, signingIn, signInWithGoogle, logout } = useAuth();
const periodStore = usePeriodStore();

const userName = computed(() => user.value?.displayName || user.value?.email || 'User');
const signInLabel = computed(() => signingIn.value ? 'Signing in...' : 'Sign in');

async function handleSignOut() {
  // The periods saved in the browser are decrypted, so they must not outlive
  // the session.
  if (await logout()) {
    periodStore.clearLocalStorage();
  }
}

const menuItems = computed<DropdownMenuItem[][]>(() => [
  [{ label: userName.value, type: 'label' }],
  [{ label: 'Sign out', icon: 'i-lucide-log-out', onSelect: handleSignOut }],
]);
</script>
