<template>
  <div
    class="container relative flex flex-col min-h-[calc(100vh-var(--ui-header-height))] p-4 mx-auto space-y-4 text-default bg-default rounded-xl md:max-w-3xl md:space-y-6 md:p-6">
    <!-- Title and Subtitle -->
    <div class="flex flex-col items-center justify-center text-center">
      <h1 class="pt-6 mt-10 text-2xl text-default md:text-3xl">
        <SvgIcon name="trending-up" alt="Trending Up" :width="30" :height="30" class="pt-2 md:w-9 md:h-9" />
        Multisavings
        <SvgIcon name="coffee-alt" alt="Coffee Icon" :width="30" :height="30" class="pt-2 md:w-9 md:h-9" />
      </h1>
      <h3 class="pt-4 text-lg text-default md:text-xl md:pt-6">Manage your savings across multiple accounts</h3>
      <h4 class="pt-2 text-base text-default md:text-lg">
        {{ statusText }}
      </h4>
    </div>

    <p v-if="error" role="alert" class="px-4 py-2 text-center border border-default">{{ error }}</p>

    <!-- Staging and localhost only -->
    <button v-if="testLoginEnabled && !loading && !user" class="self-center border btn border-default"
      :disabled="signingIn" @click="signInAsTester">
      Login as tester
    </button>

    <!-- Accounts Component -->
    <div v-if="user" class="flex flex-col items-center justify-center w-full space-y-4 text-lg md:text-xl">
      <Accounts />
    </div>
    <a href="https://github.com/XPLoXe/multisavings" target="_blank"
      class="flex flex-row items-center justify-center p-4">
      <p class="text-sm ">All cloud stored data is encrypted</p>
      <SvgIcon name="github" alt="github" :width="30" :height="30" class="mx-2 " />
    </a>
  </div>
</template>

<script setup lang='ts'>
import Accounts from '~/components/Accounts.vue';
import { isTestLoginEnabled } from '~/utils/testLogin';

const { user, loading, signingIn, error, signInAsTester } = useAuth();

const statusText = computed(() => {
  if (loading.value) return 'Loading...';
  return user.value ? 'Select a period from the dropdown below' : 'Please login to start managing your accounts';
});

// Decided on the server, where the environment is known, and sent to the
// browser as a plain true or false.
const testLoginEnabled = useState('test-login-enabled', () =>
  import.meta.server ? isTestLoginEnabled(process.env, !!import.meta.dev) : false);
</script>
