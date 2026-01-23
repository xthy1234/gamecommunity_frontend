import {useUserStore} from "@/store";
import { createRouter, createWebHistory } from 'vue-router';

import Layout from '@/layout/layout_index.vue';
import Login from '@/views/user_login.vue';
import Register from '@/views/user_register.vue';
import Home from '@/views/home_page.vue';
import Profile from '@/views/user_profile.vue';
//import Settings from '@/views/modify_usersettings.vue';
/**
 * 路由配置数组，定义了应用的所有路由规则
 * 每个路由对象包含路径、名称、组件和元信息等属性
 */
const  routes =[
    /**
     * 登录注册页面路由
     * 需要游客身份访问（未登录用户）
     */
    {
        path: '/login',
        name: 'Login',
        component: Login,
        meta: {
            title: '登录',
            requireGuest: true
        }
    },
    {
        path: '/register',
        name: 'Register',
        component: Register,
        meta: {
            title: '注册',
            requireGuest: true
        }
    },
    {
        path: '/',
        component: Layout,
        redirect: '/home',
        children: [
            {
                path: 'home',
                name: 'Home',
                component: Home,
                meta: {
                    title: '首页',
                    icon: 'HomeFilled'
                }
            },
            {
                path: 'profile',
                name: 'Profile',
                component: Profile,
                meta: {
                    title: '个人资料',
                    requireAuth: true,
                    icon: 'User'
                }
            }
        ]
    }
];

/**
 * 创建Vue路由器实例
 * 使用HTML5 History模式
 */
const router = createRouter({
    history: createWebHistory(),
    routes
});

/**
 * 路由前置守卫函数
 * 在每次路由跳转前执行权限验证和页面标题设置
 * @param {Object} to - 即将要进入的目标路由对象
 * @param {Object} from - 当前导航正要离开的路由对象
 * @param {Function} next - 用来resolve这个钩子的函数，必须调用
 */
router.beforeEach(async (to_path, from_path, next) => {
    const userStore = useUserStore();

    // 设置页面标题
    if (to_path.meta.title) {
        document.title = `${to_path.meta.title} - 用户系统`;
    }

    // 检查并处理token过期情况
    const expires = localStorage.getItem('token_expires');
    if (expires && new Date(expires) < new Date()) {
        await userStore.logout(); // 使用 await 等待登出完成
    }

    // 权限验证逻辑
    if (to_path.matched.some(record => record.meta.requireAuth)) {
        // 需要认证的路由检查是否已登录
        if (!userStore.isLogin) {
            next({
                path: '/login',
                query: {
                    redirect: to_path.fullPath
                }
            });
        } else {
            next();
        }
    } else if (to_path.matched.some(record => record.meta.requireGuest)) {
        // 需要游客身份的路由检查是否已登录
        if (userStore.isLogin) {
            next({
                path: '/'
            });
        } else {
            next();
        }
    } else {
        next();
    }
});


export default router;
