<template>
  <div>

  </div>
</template>

<script setup>

import { ref, onMounted } from 'vue';

import { useUserStore } from '@/store';


const userStore = useUserStore();

const userInfo = ref(null);

/**
 * 加载当前用户的详细信息
 *
 * 此方法通过调用 userStore 中的方法获取用户数据，并赋值给 userInfo 响应式变量。
 * 若请求失败，则在控制台输出错误日志。
 */
const loadUserInfo = async () => {
  try {
    userInfo.value = await userStore.getUserInfo();
  } catch (error) {
    console.error('加载用户信息失败:', error);
  }
};


// 组件挂载时自动加载用户信息
onMounted(() => {
  loadUserInfo();
});



</script>




<style scoped>
/* 容器整体样式 */
.home-container {
  min-height: 100vh;
  background-color: #f5f7fa;
}

/* 顶部导航栏布局及样式 */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 40px;
  background: white;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.header h1 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

/* 用户信息区域样式 */
.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.user-info:hover {
  background-color: #f5f7fa;
}

.user-name {
  margin: 0 10px;
  font-size: 16px;
}

/* 内容区主容器样式 */
.content {
  padding: 30px;
  max-width: 1200px;
  margin: 0 auto;
}

/* 欢迎卡片样式 */
.welcome-card {
  margin-bottom: 30px;
}

.card-header {
  font-size: 18px;
  font-weight: bold;
}

/* 用户详情列表样式 */
.user-details {
  padding: 10px 0;
}

.detail-item {
  display: flex;
  margin: 15px 0;
  padding: 10px;
  background-color: #f9f9f9;
  border-radius: 4px;
}

.detail-item .label {
  font-weight: bold;
  min-width: 100px;
  color: #666;
}

.detail-item .value {
  color: #333;
}

/* 快捷操作区域样式 */
.quick-actions {
  margin-top: 30px;
}

.action-card {
  height: 200px;
  display: flex;
  flex-direction: column;
}

.action-header {
  display: flex;
  align-items: center;
  font-weight: bold;
}

.action-header .el-icon {
  margin-right: 10px;
  color: #409eff;
}

.action-card p {
  flex-grow: 1;
  color: #666;
  margin: 15px 0;
}

.action-card .el-button {
  align-self: flex-start;
}
</style>
