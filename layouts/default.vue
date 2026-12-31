<template>
  <div>
    <AleNavbar :current="appConfig.site.appId">
      <template #right>
        <NavAuth />
      </template>
    </AleNavbar>
    <UMain>
      <slot />
    </UMain>
  </div>
</template>

<script setup lang="ts">
const appConfig = useAppConfig()
</script>
