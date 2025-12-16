import {useUserStore} from "@/store";
import { createRouter, createWebHistory } from 'vue-router';

const  routes =[

    {
        path: '/',
        redirect: '/home'
    },
    {
        path: '/login',
        name: 'Login',
        component: () => import('@/views/user_login.vue'),
        meta: {
            title: '登录',
            requireGuest: true
        }
    },
    {
        path: '/register',
        name: 'Register',
        component: () => import('@/views/user_register.vue'),
        meta: {
            title: '注册',
            requireGuest: true
        }
    },
    {
        path: '/home',
        name: 'Home',
        component: () => import('@/views/main_home.vue'),
        meta: {
            title: '首页',
            requireAuth: true
        }
    },
];

const router = createRouter({
    history: createWebHistory(),
    routes
});

router.beforeEach(async (to, from, next) => {
    const userStore = useUserStore();

    if (to.meta.title) {
        document.title = `${to.meta.title} - 用户系统`;
    }

    const expires = localStorage.getItem('token_expires');
    if (expires && new Date(expires) < new Date()) {
        await userStore.logout(); // 使用 await 等待登出完成
    }

    if (to.matched.some(record => record.meta.requireAuth)) {
        if (!userStore.isLogin) {
            next({
                path: '/login',
                query: {
                    redirect: to.fullPath
                }
            });
        } else {
            next();
        }
    } else if (to.matched.some(record => record.meta.requireGuest)) {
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