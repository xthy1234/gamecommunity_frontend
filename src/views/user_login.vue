

<template>
<div class="login-container" >
  <div class="login-box">
    <div class="login-header">
      <h2>用户登录</h2>
      <p>欢迎回来，请登录</p>
    </div>


<el-form
    ref="loginFormRef"
    :model="loginForm"
    :rules="loginRules"
    class="login-form"
    @keyup.enter="handlelogin"
    label-width="80px">
  <el-form-item prop="username">
    <el-input v-model="loginForm.username"
              placeholder="请输入用户名"
              prefix-icon="User"
              size="large"
              clearable
    />
  </el-form-item>
  <el-form-item prop="password">
    <el-input v-model="loginForm.password"
              placeholder="请输入密码"
              prefix-icon="Lock"
              size="large"
              clearable
              type="password"
              show-password
    />
  </el-form-item>
  <el-form-item>
    <el-checkbox v-model="loginForm.rememberMe">记住我</el-checkbox>
    <div style="float: right;">
      <el-link type="primary" :underline="false" @click="$router.push('/forgot')">
        忘记密码
      </el-link>
    </div>
  </el-form-item>
  <el-form-item>
    <el-button
        type="primary"
        size="large"
        :loading="loading"
        style="width: 100%"
        @click="handlelogin"
    >
      {{ loading ? '登录中...' : '登录' }}
    </el-button>
  </el-form-item>
  <div class="login-footer">
    <span>没有账号？</span>
    <el-link
        type="primary"
        :underline="false"
        @click="$router.push('/register')"
    >
      立即注册
    </el-link>
  </div>
</el-form>
  </div>
</div>

</template>
<script setup>

import {useUserStore} from "@/store";
import {ref} from "vue";
import {ElMessage} from "element-plus";
import {useRoute, useRouter} from "vue-router";

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const loginFormRef= ref();
const loading = ref(false);
const loginForm = ref({
  username: '',
  password: '',
  rememberMe: false
});

const loginRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur'}
  ]
};

const handlelogin = async () => {
  try {
    await loginFormRef.value.validate();
    loading.value = true;
    await userStore.login(loginForm.value);
    loading.value = false;
    router.push(route.query.redirect || '/');
  } catch (error) {
    loading.value = false;
    if (error.message !== '表单验证失败' ){
      ElMessage.error(error.message ||'登录失败');
    }
  }finally {
    loading.value=false;
  }
};

const init = async () => {
  if (userStore.isLogin){
    try {
      await userStore.getUserInfo();
    }catch (error){
      await userStore.logout();
    }
  }
};

init();

</script>
<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-box {
  width: 400px;
  padding: 40px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 15px 35px rgba(50, 50, 93, 0.1), 0 5px 15px rgba(0, 0, 0, 0.07);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h2 {
  margin: 0 0 10px 0;
  color: #333;
  font-size: 28px;
}

.login-header p {
  margin: 0;
  color: #666;
  font-size: 14px;
}

.login-form {
  margin-top: 20px;
}

.login-footer {
  text-align: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
  color: #666;
  font-size: 14px;
}

.login-footer .el-link {
  margin-left: 5px;
}
</style>