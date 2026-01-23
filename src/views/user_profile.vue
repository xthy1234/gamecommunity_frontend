<template>
  <div class="home-container">
    <!-- 页面头部区域：展示标题与用户信息下拉菜单 -->
    <div class="header">
      <div class="header-left">
        <h1>个人资料</h1>
      </div>
      <div class="header-right">
        <!-- 用户信息下拉菜单 -->
        <el-dropdown @command="handleCommand">
          <span class="user-info">
            <!-- 显示用户头像或首字母 -->
            <el-avatar :size="40" :src="userInfo?.avatar">
              {{ userInfo?.nickname?.charAt(0) }}
            </el-avatar>
            <!-- 显示用户昵称或用户名 -->
            <span class="user-name">{{ userInfo?.nickname || userInfo?.username }}</span>
            <el-icon><ArrowDown /></el-icon>
          </span>
          <!-- 下拉菜单项 -->
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">个人资料</el-dropdown-item>
              <el-dropdown-item command="settings">设置</el-dropdown-item>
              <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 主体内容区域 -->
    <div class="content">
      <!-- 展示用户基本信息的卡片 -->
      <div class="welcome-card">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>用户信息</span>
            </div>
          </template>

          <div class="user-details">
            <div class="detail-item">
              <span class="label">用户名：</span>
              <span class="value">{{ userInfo?.name }}</span>
            </div>
            <div class="detail-item">
              <span class="label">账号：</span>
              <span class="value">{{ userInfo?.account }}</span>
            </div>
            <div class="detail-item">
              <span class="label">邮箱：</span>
              <span class="value">{{ userInfo?.email }}</span>
            </div>
            <div class="detail-item">
              <span class="label">手机号：</span>
              <span class="value">{{ userInfo?.phone || '未设置' }}</span>
            </div>
            <div class="detail-item">
              <span class="label">注册时间：</span>
              <span class="value">{{ userInfo?.createTime }}</span>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 快捷操作区域 -->
      <div class="quick-actions">
        <el-row :gutter="20">
          <!-- 修改资料快捷入口 -->
          <el-col :span="8">
            <el-card shadow="hover" class="action-card">
              <template #header>
                <div class="action-header">
                  <el-icon size="24"><User /></el-icon>
                  <span>修改资料</span>
                </div>
              </template>
              <p>更新您的个人信息</p>
              <el-button type="primary" @click="goToProfile">去修改</el-button>
            </el-card>
          </el-col>
          <!-- 修改密码快捷入口 -->
          <el-col :span="8">
            <el-card shadow="hover" class="action-card">
              <template #header>
                <div class="action-header">
                  <el-icon size="24"><Lock /></el-icon>
                  <span>修改密码</span>
                </div>
              </template>
              <p>定期更改密码保护账户安全</p>
              <el-button type="primary" @click="goToPassword">去修改</el-button>
            </el-card>
          </el-col>
          <!-- 账户设置快捷入口 -->
          <el-col :span="8">
            <el-card shadow="hover" class="action-card">
              <template #header>
                <div class="action-header">
                  <el-icon size="24"><Setting /></el-icon>
                  <span>账户设置</span>
                </div>
              </template>
              <p>管理您的账户偏好设置</p>
              <el-button type="primary" @click="goToSettings">去设置</el-button>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ArrowDown, User, Lock, Setting } from '@element-plus/icons-vue';
import { useUserStore } from '@/store';

const router = useRouter();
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

/**
 * 处理顶部用户菜单中的命令点击事件
 *
 * 根据传入的 command 参数执行不同的逻辑：
 * - logout：弹出确认框后登出并跳转到登录页；
 * - profile：跳转至个人资料页面；
 * - settings：跳转至设置页面。
 *
 * @param {string} command - 来自 el-dropdown 的指令标识符（如 "logout", "profile"）
 */
const handleCommand = async (command) => {
  if (command === 'logout') {
    try {
      await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      });

      await userStore.logout();
      ElMessage.success('已退出登录');
      router.push('/login');
    } catch (error) {
      // 用户取消
    }
  } else if (command === 'profile') {
    await router.push('/profile');
  } else if (command === 'settings') {
    await router.push('/ModifyUserSettings');
  }
};

// 新增导航方法
const goToProfile = () => {
  router.push('/modifyUserProfile');
};

const goToPassword = () => {
  router.push('/modifyUserPassword');
};

const goToSettings = () => {
  router.push('/ModifyUserSettings');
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
