import {defineStore} from 'pinia';
import {computed, ref} from "vue";
import auth from "@/api/auth";

/**
 * 用户状态管理store
 * 管理用户登录状态、用户信息以及相关的认证操作
 */
export const useUserStore = defineStore('user',() => {

    // 从localStorage初始化token和用户信息
    const token = ref(localStorage.getItem('token')|| '');
    const userInfo = ref(JSON.parse(localStorage.getItem('userInfo')|| 'null'));

    /**
     * 计算属性：判断用户是否已登录
     * @returns {boolean} 如果存在token则返回true，否则返回false
     */
    const isLogin = computed(() => {
        return !!token.value;
    })

    /**
     * 用户登录功能
     * @param {Object} data - 登录表单数据
     * @param {string} data.account - 账号
     * @param {string} data.password - 密码
     * @param {boolean} data.rememberMe - 是否记住登录状态
     * @returns {Promise<Object>} 登录接口返回的结果
     */
    const login = async (data) => {
        const result = await auth.login(data);
        console.log(result)
        console.log(token.value)
        console.log(result.token)
        console.log(result.userInfo)
        token.value = result.token;
        userInfo.value = result.userInfo;

        localStorage.setItem('token', token.value);
        localStorage.setItem('userInfo', JSON.stringify(userInfo.value));

        if (data.rememberMe){
            const expires = new Date();
            expires.setDate(expires.getDate() + 7);
            localStorage.setItem('token_expires', expires.toISOString());
        }
        return result;
    };

    /**
     * 用户注册功能
     * @param {Object} data - 注册表单数据
     * @returns {Promise<Object>} 注册接口返回的结果
     */
    const register = async (data) => {
        return await auth.register(data);
    }

    /**
     * 用户退出登录功能
     * @returns {Promise<void>}
     */
    const logout = async () => {
        try{
            await auth.logout();
        }finally {
            token.value = '';
            userInfo.value = null;
            localStorage.removeItem('token');
            localStorage.removeItem('userInfo');
            localStorage.removeItem('token_expires');
        }
    };

    /**
     * 获取用户信息功能
     * @returns {Promise<Object>} 用户信息数据
     */
    const getUserInfo = async () => {
        const info = await auth.getUserInfo();
        userInfo.value = info;
        localStorage.setItem('userInfo', JSON.stringify(info));
        return info;
    };

    return {
        token,
        userInfo,
        isLogin,
        login,
        register,
        logout,
        getUserInfo
    };
    }
)
