<template>
  <div class="sidebar-container">
    <!-- Logo区域 -->
    <div class="logo-container">
      <img src="@/assets/logo.png" alt="Logo" class="logo">
      <h1 v-show="!isCollapse" class="logo-title">管理系统</h1>
    </div>

    <!-- 用户信息区域 -->
    <div class="user-info" @click="goToProfile" v-show="!isCollapse">
      <el-avatar :size="40" :src="userInfo?.avatar" class="user-avatar">
        {{ userInfo?.nickname?.charAt(0) }}
      </el-avatar>
      <div class="user-details">
        <div class="user-name">{{ userInfo?.name || userInfo?.username }}</div>
        <div class="user-email">{{ userInfo?.email }}</div>
      </div>
    </div>

    <!-- 菜单区域 -->
    <el-scrollbar class="sidebar-scrollbar">
      <el-menu
          :default-active="activeMenu"
          :collapse="isCollapse"
          :unique-opened="true"
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#409eff"
          router
      >
        <template v-for="item in menuList" :key="item.path">
          <!-- 有子菜单的项 -->
          <el-sub-menu v-if="item.children && item.children.length > 0" :index="item.path">
            <template #title>
              <el-icon v-if="item.icon">
                <component :is="item.icon" />
              </el-icon>
              <span>{{ item.title }}</span>
            </template>

            <el-menu-item
                v-for="child in item.children"
                :key="child.path"
                :index="child.path"
            >
              <el-icon v-if="child.icon">
                <component :is="child.icon" />
              </el-icon>
              <template #title>{{ child.title }}</template>
            </el-menu-item>
          </el-sub-menu>

          <!-- 没有子菜单的项 -->
          <el-menu-item v-else :index="item.path">
            <el-icon v-if="item.icon">
              <component :is="item.icon" />
            </el-icon>
            <template #title>{{ item.title }}</template>
          </el-menu-item>
        </template>
      </el-menu>
    </el-scrollbar>

    <!-- 底部操作区域 -->
    <div class="sidebar-footer">
      <el-tooltip :content="isCollapse ? '展开菜单' : '折叠菜单'" placement="right">
        <div class="collapse-btn" @click="toggleCollapse">
          <el-icon>
            <Expand v-if="isCollapse" />
            <Fold v-else />
          </el-icon>
        </div>
      </el-tooltip>

      <el-dropdown @command="handleCommand" v-show="!isCollapse">
        <div class="user-actions">
          <el-icon><MoreFilled /></el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile">
              <el-icon><User /></el-icon>个人资料
            </el-dropdown-item>
            <el-dropdown-item command="settings">
              <el-icon><Setting /></el-icon>系统设置
            </el-dropdown-item>
            <el-dropdown-item divided command="logout">
              <el-icon><SwitchButton /></el-icon>退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  HomeFilled, User, Setting, Document,
  Goods, ShoppingCart, PieChart,
  Expand, Fold, MoreFilled, SwitchButton
} from '@element-plus/icons-vue';
import { useUserStore } from '@/store';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

const isCollapse = ref(false);
const userInfo = ref(null);

// 菜单配置
const menuList = ref([
  {
    path: '/home',
    title: '首页',
    icon: HomeFilled
  },
  {
    path: '/user',
    title: '用户管理',
    icon: User,
    children: [
      { path: '/user/list', title: '用户列表' },
      { path: '/user/add', title: '添加用户' }
    ]
  },
  {
    path: '/product',
    title: '商品管理',
    icon: Goods,
    children: [
      { path: '/product/list', title: '商品列表' },
      { path: '/product/category', title: '商品分类' }
    ]
  },
  {
    path: '/order',
    title: '订单管理',
    icon: ShoppingCart,
    children: [
      { path: '/order/list', title: '订单列表' },
      { path: '/order/statistics', title: '订单统计' }
    ]
  },
  {
    path: '/content',
    title: '内容管理',
    icon: Document,
    children: [
      { path: '/article/list', title: '文章管理' },
      { path: '/category/list', title: '分类管理' }
    ]
  },
  {
    path: '/statistics',
    title: '数据统计',
    icon: PieChart,
    children: [
      { path: '/statistics/user', title: '用户统计' },
      { path: '/statistics/sales', title: '销售统计' }
    ]
  },
  {
    path: '/system',
    title: '系统设置',
    icon: Setting,
    children: [
      { path: '/system/config', title: '系统配置' },
      { path: '/system/log', title: '操作日志' }
    ]
  }
]);

// 计算当前激活的菜单
const activeMenu = computed(() => {
  const { path } = route;
  // 如果直接匹配到菜单项，使用它
  const matched = menuList.value.find(item => item.path === path);
  if (matched) return path;

  // 否则查找子菜单
  for (const item of menuList.value) {
    if (item.children) {
      const child = item.children.find(child => child.path === path);
      if (child) return child.path;
    }
  }

  return '/home';
});

// 加载用户信息
const loadUserInfo = async () => {
  try {
    userInfo.value = await userStore.getUserInfo();
  } catch (error) {
    console.error('加载用户信息失败:', error);
  }
};

// 切换侧边栏折叠状态
const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value;
};

// 处理下拉菜单命令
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
      await router.push('/login');
    } catch (error) {
      // 用户取消
    }
  } else if (command === 'profile') {
    await router.push('/profile');
  } else if (command === 'settings') {
    await router.push('/settings');
  }
};

// 跳转到个人资料页
const goToProfile = () => {
  router.push('/profile');
};

onMounted(() => {
  loadUserInfo();
});
</script>

<style scoped>
.sidebar-container {
  width: 100%;
  height: 100%;
  background-color: #304156;
  display: flex;
  flex-direction: column;
  transition: width 0.3s;
}

.logo-container {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo {
  width: 32px;
  height: 32px;
}

.logo-title {
  margin-left: 12px;
  color: #fff;
  font-size: 18px;
  font-weight: bold;
  white-space: nowrap;
  opacity: 1;
  transition: opacity 0.3s;
}

.user-info {
  padding: 20px;
  display: flex;
  align-items: center;
  cursor: pointer;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s;
}

.user-info:hover {
  background-color: rgba(255, 255, 255, 0.05);
}

.user-avatar {
  flex-shrink: 0;
}

.user-details {
  margin-left: 12px;
  color: #bfcbd9;
  overflow: hidden;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 4px;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}

.user-email {
  font-size: 12px;
  opacity: 0.7;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}

.sidebar-scrollbar {
  flex: 1;
  overflow: hidden;
}

.sidebar-scrollbar :deep(.el-scrollbar__wrap) {
  overflow-x: hidden;
}

.sidebar-scrollbar :deep(.el-menu) {
  border-right: none;
}

.sidebar-footer {
  height: 50px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.collapse-btn {
  cursor: pointer;
  color: #bfcbd9;
  font-size: 18px;
  transition: color 0.3s;
}

.collapse-btn:hover {
  color: #fff;
}

.user-actions {
  cursor: pointer;
  color: #bfcbd9;
  font-size: 18px;
  transition: color 0.3s;
}

.user-actions:hover {
  color: #fff;
}

/* 折叠状态下的样式 */
.sidebar-container:not(.is-collapse) {
  width: 220px;
}

.sidebar-container.is-collapse {
  width: 64px;
}

.sidebar-container.is-collapse .logo-title,
.sidebar-container.is-collapse .user-info,
.sidebar-container.is-collapse .user-actions {
  opacity: 0;
  width: 0;
  padding: 0;
  margin: 0;
  overflow: hidden;
}

.sidebar-container.is-collapse .logo-container {
  justify-content: center;
}

.sidebar-container.is-collapse .el-menu--collapse .el-sub-menu__title span,
.sidebar-container.is-collapse .el-menu--collapse .el-menu-item span {
  height: 0;
  width: 0;
  overflow: hidden;
  visibility: hidden;
  display: inline-block;
}
</style>