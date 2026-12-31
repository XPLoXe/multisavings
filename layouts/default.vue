<template>
  <div>
    <AleNavbar :current="appConfig.site.appId" />
    <UMain>
      <slot />
    </UMain>
  </div>
</template>

<script setup lang="ts">
const appConfig = useAppConfig()
</script>
