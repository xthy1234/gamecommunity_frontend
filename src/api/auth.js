import request from "@/utils/request";

/**
 * 认证相关API接口
 * 提供用户登录、注册、获取用户信息和退出登录等功能
 */
export default {
    /**
     * 用户登录接口
     * @param {Object} data - 登录表单数据
     * @param {string} data.account - 账号
     * @param {string} data.password - 密码
     * @returns {Promise} 返回登录结果的Promise对象
     */
    login(data){
        return request({
            url: '/api/auth/login',
            method: 'post',
            data
        });
    },

    /**
     * 用户注册接口
     * @param {Object} data - 注册表单数据
     * @param {string} data.account - 账号
     * @param {string} data.password - 密码
     * @param {string} data.email - 邮箱地址
     * @returns {Promise} 返回注册结果的Promise对象
     */
    register(data){
        return request({
            url: '/api/auth/register',
            method: 'post',
            data
        });
    },

    /**
     * 获取当前用户信息接口
     * @returns {Promise} 返回用户信息的Promise对象
     */
    getUserInfo(){
        return request({
            url: '/api/auth/userinfo',
            method: 'get'
        });
    },

    /**
     * 用户退出登录接口
     * @returns {Promise} 返回退出结果的Promise对象
     */
    logout() {
        return request({
            url: '/api/auth/logout',
            method: 'post'
        });
    }
}
