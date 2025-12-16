import { defineStore } from 'pinia';
import {computed, ref} from "vue";
import auth from "@/api/auth";

export const useUserStore = defineStore('user',() => {

    const token = ref(localStorage.getItem('token')|| '');
    const userInfo = ref(JSON.parse(localStorage.getItem('userInfo')|| 'null'));

    const isLogin = computed(() => {
        return !!token.value;
    })
    const login = async (data) => {
        const result = await auth.login(data);

        token.value = result.data.token;
        userInfo.value = result.data.user;

        localStorage.setItem('token', token.value);
        localStorage.setItem('userInfo', JSON.stringify(userInfo.value));

        if (data.rememberMe){
            const expires = new Date();
            expires.setDate(expires.getDate() + 7);
            localStorage.setItem('token_expires', expires.toISOString());
        }
        return result;
    };
    const register = async (data) => {
        const result = await auth.register(data);
        return result;
    }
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