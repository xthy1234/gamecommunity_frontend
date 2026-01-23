<template>
<div class="login-container" >
  <div class="login-box">
    <div class="login-header">
      <h2>用户登录</h2>
      <p>欢迎回来，请登录</p>
    </div>

    <!-- 登录表单 -->
    <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        @keyup.enter="handlelogin"
        label-width="80px">
      <el-form-item prop="account">
        <el-input v-model="loginForm.account"
                  placeholder="请输入登录账号"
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
          <el-link
              type="primary"
              :underline="false"
              @click="goToForgotPassword">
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
            @click="goToRegister">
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

// 控制登录按钮加载状态
const loading = ref(false);

// 登录表单数据模型
const loginForm = ref({
  account: '',
  password: '',
  rememberMe: false
});
const goToRegister = () => {
  router.push('/register');
};

const goToForgotPassword = () => {
  router.push('/forgot');
};
// 登录表单校验规则
const loginRules = {
  account: [
    { required: true, message: '请输入登录账号', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur'}
  ]
};

/**
 * 处理用户登录逻辑
 * 验证表单 -> 设置加载状态 -> 调用 store 的登录方法 -> 根据 redirect 参数跳转页面
 */
const handlelogin = async () => {
  //console.log("点击了登录按钮")
  try {
    //console.log("触发表单验证")
    if(!loginFormRef.value){
      throw new Error('表单引用未找到');
    }
    // 触发表单验证
    await loginFormRef.value.validate();
    //console.log("开始登录流程")
    // 开始登录流程，显示加载动画
    loading.value = true;
    //console.log("test")
    //console.log(loginForm.value)
    // 执行登录操作
    await userStore.login(loginForm.value);
    //console.log("test")
    //console.log(loginForm.value)
    // 登录成功后关闭加载动画
    loading.value = false;
    
    // 获取重定向路径（如果有）
    const redirect = Array.isArray(route.query.redirect) 
      ? route.query.redirect[0] 
      : route.query.redirect;

    // 跳转到目标页面或首页
    await router.push(redirect || '/');
    console.log("登录成功")
  } catch (error) {
    // 登录失败时关闭加载动画
    console.error('验证失败:', error)
    loading.value = false;
    
    // 显示错误信息（排除表单验证失败的情况）
    if (error.message !== '表单验证失败' ){
      ElMessage.error(error.message ||'登录失败');
    }
  }finally {
    // 确保加载状态被清除
    loading.value=false;
  }
};

/**
 * 初始化函数：检查用户是否已登录并获取用户信息
 * 如果用户已登录则尝试获取用户信息，若失败则退出登录
 */
const init = async () => {
  // 判断用户是否已经登录
  if (userStore.isLogin){
    try {
      // 已登录状态下获取用户详细信息
      await userStore.getUserInfo();
    }catch (error){
      // 获取用户信息失败时执行登出操作
      await userStore.logout();
    }
  }
};

// 页面初始化时运行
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
