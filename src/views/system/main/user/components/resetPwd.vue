<template>
  <el-dialog
      :model-value="props.visible"
      :fullscreen="dgField.fullScreen"
      v-bind="dgField"
      @open="openDialog"
      @close="closeDialog"
  >
    <!--header-->
    <template #header>
      <div class="my-dialog-header">
        <div class="my-dialog-header-title">{{ dgField.title }}</div>
        <div class="my-dialog-header-icon">
          <el-tooltip effect="dark" content="关闭" placement="top">
            <el-icon @click="closeDialog">
              <Close />
            </el-icon>
          </el-tooltip>
        </div>
      </div>
    </template>

    <!--body-->
    <div class="my-dialog-body reset-pwd-body">
      <div class="reset-pwd-tip">
        <el-icon class="reset-pwd-tip-icon"><WarningFilled /></el-icon>
        <span>重置后原密码将立即失效，请通知用户及时使用新密码登录。</span>
      </div>
      <div class="reset-pwd-card">
        <div class="reset-pwd-card-item">
          <span class="reset-pwd-card-label">账号</span>
          <span class="reset-pwd-card-value">{{ rtxId }}</span>
        </div>
        <div class="reset-pwd-card-item">
          <span class="reset-pwd-card-label">初始密码</span>
          <span class="reset-pwd-card-value reset-pwd-card-value--danger">{{ defaultPassword }}</span>
        </div>
      </div>
    </div>

    <!--footer-->
    <template #footer>
      <div class="my-dialog-footer">
        <el-button :disabled="btnDisabled" @click="closeDialog">取 消</el-button>
        <el-button :disabled="btnDisabled" :loading="btnLoading" type="primary" @click="confirm">确 定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang='ts'>
import { ref, reactive, defineProps, defineEmits } from 'vue';
import { dialogField } from "@/utils/attrs/field";
import {SysMainUserDefaultPwdApi, SysMainUserResetPwdApi} from "@/api/modules/systemMain";
import { ElNotification } from 'element-plus';

const dgConfigField = reactive({
  title: '重置密码',
  width: '32%',
  top: '14%'
});
const dgField = {...dialogField, ...dgConfigField}; // DIALOG属性
const emit = defineEmits(['update:visible']);
const defaultPassword = ref("abc1234"); // 默认密码
const btnDisabled = ref(false); // 禁用
const btnLoading = ref(false); // 加载中
const props = defineProps({
  visible: {
    type: Boolean,
    required: true,
    default: false
  },
  md5: {
    type: String,
    required: true,
    default: ''
  },
  rtxId: {
    type: String,
    required: true,
    default: ''
  }
});

// 关闭
function closeDialog() {
  emit('update:visible', false);
};

// 打开
function openDialog() {
  fetchApiData()
};

// 全屏
/*
function fullScreen() {
  field.fullScreen = !field.fullScreen;
};
*/

// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
//              ↑Dialog通用配置         ↓定制化方法
// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

// 请求数据API
const fetchApiData = async () => {
  const response = await SysMainUserDefaultPwdApi();
  if (response.data) {
    defaultPassword.value = (response.data as { password: string }).password;
  }
};

// 确认
const confirm = () => {
  btnDisabled.value = true;
  btnLoading.value = true;
  SysMainUserResetPwdApi({ md5: props.md5 }).then(() => {
    ElNotification.success({
      title: '提示',
      message: '重置密码成功'
    });
    closeDialog();
  }).finally(() => {
    btnDisabled.value = false;
    btnLoading.value = false;
  })
};
</script>

<style scoped>
.reset-pwd-body {
  padding: 20px 24px 8px;
}

.reset-pwd-tip {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px 14px;
  margin-bottom: 18px;
  font-size: 14px;
  line-height: 1.6;
  color: var(--el-color-warning-dark-2);
  background: var(--el-color-warning-light-9);
  border: 1px solid var(--el-color-warning-light-5);
  border-radius: 6px;
}

.reset-pwd-tip-icon {
  margin-top: 2px;
  font-size: 16px;
}

.reset-pwd-card {
  padding: 4px 18px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  background: var(--el-bg-color);
}

.reset-pwd-card-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 0;
  line-height: 1.5;
}

.reset-pwd-card-item + .reset-pwd-card-item {
  border-top: 1px solid var(--el-border-color-lighter);
}

.reset-pwd-card-label {
  font-size: 15px;
  color: var(--el-text-color-regular);
}

.reset-pwd-card-value {
  font-size: 20px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.reset-pwd-card-value--danger {
  color: var(--el-color-danger);
  font-family: monospace;
  letter-spacing: 1px;
}
</style>
