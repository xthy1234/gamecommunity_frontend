<template>
<p>测试页面</p>
  <button @click="goToUserProfile">用户信息</button>
</template>

<script setup>
import router from "@/router";

const goToUserProfile = () => {
  router.push('/profile');
};
</script>
<style scoped>
</style>