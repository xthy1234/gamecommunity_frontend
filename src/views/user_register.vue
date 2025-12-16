 模板
<!-- src/views/Register.vue -->
<template>
  <div class="register-container">
    <div class="register-box">
      <div class="register-header">
        <h2>用户注册</h2>
        <p>创建您的账户</p>
      </div>

      <el-form
          ref="registerFormRef"
          :model="registerForm"
          :rules="registerRules"
          class="register-form"
          @keyup.enter="handleRegister"
      >
        <el-form-item prop="username">
          <el-input
              v-model="registerForm.username"
              placeholder="请输入用户名（3-20位字母、数字、下划线）"
              prefix-icon="User"
              size="large"
              clearable
          />
        </el-form-item>

        <el-form-item prop="nickname">
          <el-input
              v-model="registerForm.nickname"
              placeholder="请输入昵称"
              prefix-icon="User"
              size="large"
              clearable
          />
        </el-form-item>

        <el-form-item prop="email">
          <el-input
              v-model="registerForm.email"
              placeholder="请输入邮箱"
              prefix-icon="Message"
              size="large"
              clearable
          />
        </el-form-item>

        <el-form-item prop="phone">
          <el-input
              v-model="registerForm.phone"
              placeholder="请输入手机号（可选）"
              prefix-icon="Phone"
              size="large"
              clearable
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
              v-model="registerForm.password"
              type="password"
              placeholder="请输入密码（6-20位）"
              prefix-icon="Lock"
              size="large"
              show-password
              clearable
          />
        </el-form-item>

        <el-form-item prop="confirmPassword">
          <el-input
              v-model="registerForm.confirmPassword"
              type="password"
              placeholder="请确认密码"
              prefix-icon="Lock"
              size="large"
              show-password
              clearable
          />
        </el-form-item>

        <el-form-item>
          <el-button
              type="primary"
              size="large"
              :loading="loading"
              @click="handleRegister"
              style="width: 100%;"
          >
            {{ loading ? '注册中...' : '注册' }}
          </el-button>
        </el-form-item>

        <div class="register-footer">
          <span>已有账户?</span>
          <el-link type="primary" :underline="false" @click="$router.push('/login')">
            立即登录
          </el-link>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import {createRouter as $router, useRouter} from 'vue-router';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/store';

const router = useRouter();
const userStore = useUserStore();

const registerFormRef = ref();
const loading = ref(false);

/**
 * 注册表单数据模型
 */
const registerForm = reactive({
  username: '',
  nickname: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: ''
});

/**
 * 用户名验证规则函数
 * @param {Object} rule - 表单校验规则对象
 * @param {*} value - 当前字段的值
 * @param {Function} callback - 回调函数，用于返回验证结果
 */
const validateUsername = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入用户名'));
  } else if (!/^[a-zA-Z0-9_]+$/.test(value)) {
    callback(new Error('用户名只能包含字母、数字和下划线'));
  } else if (value.length < 3 || value.length > 20) {
    callback(new Error('用户名长度3-20个字符'));
  } else {
    callback();
  }
};

/**
 * 密码验证规则函数
 * @param {Object} rule - 表单校验规则对象
 * @param {*} value - 当前字段的值
 * @param {Function} callback - 回调函数，用于返回验证结果
 */
const validatePassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入密码'));
  } else if (value.length < 6 || value.length > 20) {
    callback(new Error('密码长度6-20个字符'));
  } else {
    callback();
  }
};

/**
 * 确认密码验证规则函数
 * @param {Object} rule - 表单校验规则对象
 * @param {*} value - 当前字段的值
 * @param {Function} callback - 回调函数，用于返回验证结果
 */
const validateConfirmPassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请确认密码'));
  } else if (value !== registerForm.password) {
    callback(new Error('两次输入的密码不一致'));
  } else {
    callback();
  }
};

/**
 * 注册表单验证规则配置
 */
const registerRules = {
  username: [
    { validator: validateUsername, trigger: 'blur' }
  ],
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 20, message: '昵称长度2-20个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  password: [
    { validator: validatePassword, trigger: 'blur' }
  ],
  confirmPassword: [
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
};

/**
 * 处理用户注册逻辑
 * 包括表单验证、提交请求以及跳转等操作
 */
const handleRegister = async () => {
  try {
    // 验证表单
    await registerFormRef.value.validate();

    loading.value = true;

    // 调用store的register方法
    await userStore.register(registerForm);

    ElMessage.success('注册成功！');

    // 跳转到登录页面
    setTimeout(() => {
      router.push('/login');
    }, 1500);

  } catch (error) {
    console.error('注册失败:', error);
    if (error.message !== '表单验证失败') {
      ElMessage.error(error.message || '注册失败');
    }
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.register-box {
  width: 450px;
  padding: 40px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 15px 35px rgba(50, 50, 93, 0.1), 0 5px 15px rgba(0, 0, 0, 0.07);
}

.register-header {
  text-align: center;
  margin-bottom: 30px;
}

.register-header h2 {
  margin: 0 0 10px 0;
  color: #333;
  font-size: 28px;
}

.register-header p {
  margin: 0;
  color: #666;
  font-size: 14px;
}

.register-form {
  margin-top: 20px;
}

.register-footer {
  text-align: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
  color: #666;
  font-size: 14px;
}

.register-footer .el-link {
  margin-left: 5px;
}
</style>
