
import axios from 'axios';
import { ElMessage } from 'element-plus';
import router from '@/router';

const request = axios.create({
    baseURL: process.env.VUE_APP_BASE_API || 'http://localhost:8080',
    timeout: 10000
});

request.interceptors.request.use(
    config => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    error => {
        return Promise.reject(error);
    }
)

request.interceptors.response.use(
    response => {
        const responseData = response.data;
        if(response.config.responseType === 'blob'){
            return responseData;
        }
        if (responseData.code === 200) {
            return responseData.data;
        }else if(responseData.code === 401){
            ElMessage.error(responseData.message || '登录已过期，请重新登录');
            localStorage.removeItem('token');
            router.push('/login');
            return Promise.reject(new Error(responseData.message || '登录已过期' ));
        }else{
            ElMessage.error(responseData.message || '请求失败');
            return Promise.reject(new Error(responseData.message || '请求失败' ));
        }
    },
    error => {
        console.error('请求错误:', error)

        if(error.response){
            switch (error.response.status){
                case 401:
                    ElMessage.error('登录已过期，请重新登录');
                    localStorage.removeItem('token');
                    router.push('/login');
                    break;
                case 403:
                    ElMessage.error('您没有权限访问此页面');
                    break;
                case 404:
                    ElMessage.error('请求的资源不存在');
                    break;
                case 500:
                    ElMessage.error('服务器内部错误');
                    break;
                default:
                    ElMessage.error('请求失败');
            }
        }else if(error.request){
            ElMessage.error('请求超时');
        }else{
            ElMessage.error('请求失败');
        }
        return Promise.reject(error);
    }
);

export default request;