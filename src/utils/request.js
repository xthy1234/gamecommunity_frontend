import axios from 'axios';
import { ElMessage } from 'element-plus';
import router from '@/router';

/**
 * 创建一个基于 axios 的 HTTP 请求实例，用于与后端 API 进行通信。
 * 配置了基础 URL 和请求超时时间，并设置了请求和响应拦截器来处理通用逻辑。
 */
const request = axios.create({
    baseURL: process.env.VUE_APP_BASE_API || 'http://localhost:8080',
    timeout: 10000
});

/**
 * 添加请求拦截器，在发送请求前自动添加 Authorization 头部（如果存在 token）。
 * @param {Object} config - axios 请求配置对象
 * @returns {Object} 修改后的请求配置对象
 */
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

/**
 * 添加响应拦截器，统一处理响应数据格式及常见错误状态码。
 * 对于 blob 类型的响应直接返回；对于业务状态码进行判断并做相应提示或跳转处理。
 * @param {Object} response - axios 响应对象
 * @returns {*} 根据业务状态码返回对应的数据或抛出异常
 */
request.interceptors.response.use(
    response => {
        const responseData = response.data;
        // 如果是文件下载等二进制流请求，直接返回数据
        if(response.config.responseType === 'blob'){
            return responseData;
        }
        // 判断业务状态码
        if (responseData.code === 200) {
            return responseData.data;
        }else if(responseData.code === 401){
            ElMessage.error(responseData.message || '登录已过期，请重新登录');
            localStorage.removeItem('token');
            router.push('/login').catch(err => {
                console.warn('路由跳转失败:', err);
            });
            return Promise.reject(new Error(responseData.message || '登录已过期' ));
        }else{
            ElMessage.error(responseData.message || '请求失败');
            return Promise.reject(new Error(responseData.message || '请求失败' ));
        }
    },
    /**
     * 统一处理网络层面的错误（如超时、连接失败等）
     * 并根据 HTTP 状态码给出用户友好的提示信息
     * @param {Object} error - 错误对象
     * @returns {Promise<Error>} 返回被拒绝的 Promise
     */
    error => {
        console.error('请求错误:', error)

        if(error.response){
            switch (error.response.status){
                case 401:
                    ElMessage.error('登录已过期，请重新登录');
                    localStorage.removeItem('token');
                    router.push('/login').catch(err => {
                        console.warn('路由跳转失败:', err);
                    });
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
