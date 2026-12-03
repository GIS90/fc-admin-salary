<template>
  <el-dialog :model-value="props.visible" class="pdf-config-dialog" v-bind="dgField"
             @update:model-value="handleVisibleChange">
    <template #header>
      <div class="pdf-config-header">
        <div class="pdf-config-header-icon">
          <el-icon><Setting /></el-icon>
        </div>
        <div>
          <div class="my-dialog-header-title">{{ dgField.title }}</div>
          <div class="pdf-config-subtitle">{{ ToolPdf2WordTip.subtitle }}</div>
        </div>
      </div>
    </template>

    <div class="pdf-config-body">
      <el-alert type="info" show-icon :closable="false" class="pdf-config-tip">
        {{ ToolPdf2WordTip.pageRange }}
      </el-alert>

      <el-scrollbar>
        <el-row v-if="tasks.length" class="pdf-config-row">
          <el-col v-for="task in tasks" :key="task.md5" :span="24">
            <article class="pdf-config-card">
              <header class="pdf-config-card-header">
                <div class="pdf-config-file-icon">
                  <el-icon><Document /></el-icon>
                </div>
                <div class="pdf-config-file-main">
                  <div class="pdf-config-file-name" :title="task.name">{{ task.name }}</div>
                  <div class="pdf-config-file-meta">
                    <el-tag size="small" type="info">{{ task.pageCount || '-' }} 页</el-tag>
                    <el-tag size="small" type="info">{{ formatSize(task.fileSize) }}</el-tag>
                    <el-tag v-if="option(task).password" size="small" type="warning">已填写密码</el-tag>
                  </div>
                </div>
                <el-tag size="small" :type="option(task).mode ? 'primary' : 'success'">
                  {{ option(task).mode ? '全部/范围' : '指定页码' }}
                </el-tag>
              </header>

              <el-form :model="localOptions" v-bind="formField" label-position="top"
                       class="full-width pdf-config-form">
                <el-row :gutter="24">
                  <el-col :xs="24" :sm="12">
                    <el-form-item>
                      <template #label>
                        PDF密码
                        <span class="pdf-config-label-hint">选填</span>
                      </template>
                      <el-input v-model.trim="option(task).password" v-bind="passwordField"
                                :maxlength="ProfileLen.password" :placeholder="ProfilePlace.password"
                                :disabled="btnDisabled" />
                      <div class="el-form-item-msg">{{ ToolPdf2WordTip.password }}</div>
                    </el-form-item>
                  </el-col>

                  <el-col :xs="24" :sm="12">
                    <el-form-item label="转换范围">
                      <el-radio-group v-model="option(task).mode" class="pdf-config-mode"
                                      :disabled="btnDisabled">
                        <el-radio-button :value="true">全部/范围</el-radio-button>
                        <el-radio-button :value="false">指定页码</el-radio-button>
                      </el-radio-group>
                      <div class="el-form-item-msg">
                        {{ option(task).mode ? '可选择连续页码范围' : '按 1,3-5 格式填写' }}
                      </div>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="24">
                  <el-col v-if="option(task).mode" :span="24">
                    <el-form-item>
                      <template #label>
                        页码范围
                        <span class="pdf-config-label-hint">留空表示全部页面</span>
                      </template>
                      <div class="pdf-config-range">
                        <span class="pdf-config-range-text">第</span>
                        <el-input-number v-model="option(task).start" v-bind="pageNumberField"
                                         :max="task.pageCount || pageNumberField.max"
                                         :placeholder="ProfilePlace.start" class="pdf-config-page-number"
                                         :disabled="btnDisabled" />
                        <span class="pdf-config-range-text">页 至 第</span>
                        <el-input-number v-model="option(task).end" v-bind="pageNumberField"
                                         :max="task.pageCount || pageNumberField.max"
                                         :placeholder="ProfilePlace.end" class="pdf-config-page-number"
                                         :disabled="btnDisabled" />
                        <span class="pdf-config-range-text">页</span>
                      </div>
                    </el-form-item>
                  </el-col>

                  <el-col v-else :span="24">
                    <el-form-item label="指定页码">
                      <el-input v-model.trim="option(task).pages" v-bind="inputField"
                                :maxlength="ProfileLen.pages" :placeholder="ProfilePlace.pages"
                                :disabled="btnDisabled" />
                      <div class="el-form-item-msg">{{ ToolPdf2WordTip.pages }}</div>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </article>
          </el-col>
        </el-row>
        <el-empty v-else description="没有待配置的PDF文件" />
      </el-scrollbar>
    </div>

    <template #footer>
      <div class="pdf-config-footer">
        <el-button :size="buttonField.size" :disabled="btnDisabled" @click="handleVisibleChange(false)">取 消</el-button>
        <el-button :size="buttonField.size" type="primary" :loading="btnLoading"
                   :disabled="btnDisabled || !tasks.length" @click="saveHandle">
          保存配置
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue';
import type { PropType } from 'vue';
import { Document, Setting } from '@element-plus/icons-vue';
import { ElMessage, ElNotification } from 'element-plus';
import { ToolOfficeP2WConfigApi } from '@/api/modules/toolOffice';
import {
  buttonField,
  dialogField,
  formField,
  inputField,
  inputNumberField
} from '@/utils/attrs/field';
import publicLength from '@/utils/attrs/length';
import publicPlaceHolder from '@/utils/attrs/place';
import { ToolPdf2WordTip } from '@/utils/attrs/tip';
import type {
  Pdf2WordConfigModel,
  Pdf2WordModelList,
  Pdf2WordTaskOption
} from '@/models/toolModel';

const ProfileLen = publicLength.toolPdf2WordModel;
const ProfilePlace = publicPlaceHolder.toolPdf2WordModel;

const dgConfigField = reactive({
  title: '转换设置',
  width: '55%',
  alignCenter: true,
  destroyOnClose: true
});
const dgField = { ...dialogField, ...dgConfigField }; // DIALOG属性
const passwordField = {
  ...inputField,
  type: 'password',
  showPassword: true,
  showWordLimit: false,
  prefixIcon: 'Lock'
};
const pageNumberField = { ...inputNumberField, controlsPosition: 'right' };

const props = defineProps({
  visible: { type: Boolean, default: false },
  tasks: { type: Array as PropType<Pdf2WordModelList[]>, default: () => [] },
  options: { type: Object as PropType<Record<string, Pdf2WordTaskOption>>, default: () => ({}) }
});

const emit = defineEmits(['update:visible', 'saved']);

const btnDisabled = ref(false); // 禁用
const btnLoading = ref(false); // 加载中
const localOptions = reactive<Record<string, Pdf2WordTaskOption>>({});

const baseOption = (task: Pdf2WordModelList): Pdf2WordTaskOption => {
  const pageCount = Number(task.pageCount) || 0;
  return {
    password: '',
    mode: task.mode !== false,
    start: task.start || (pageCount ? 1 : null),
    end: task.end || (pageCount || null),
    pages: task.pages || ''
  };
};

const option = (task: Pdf2WordModelList): Pdf2WordTaskOption => {
  if (!localOptions[task.md5]) {
    localOptions[task.md5] = { ...baseOption(task), ...(props.options[task.md5] || {}) };
  }
  return localOptions[task.md5];
};

const resetOptions = () => {
  Object.keys(localOptions).forEach(key => delete localOptions[key]);
  props.tasks.forEach(task => option(task));
};

watch(() => props.visible, visible => {
  if (visible) resetOptions();
});

const handleVisibleChange = (visible: boolean) => {
  emit('update:visible', visible);
};

const formatSize = (size?: number) => {
  if (!size) return '-';
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
};

const buildConfig = (task: Pdf2WordModelList): Pdf2WordConfigModel => {
  const current = option(task);
  return {
    md5: task.md5,
    password: current.password || undefined,
    mode: current.mode,
    start: current.mode ? (current.start ?? undefined) : undefined,
    end: current.mode ? (current.end ?? undefined) : undefined,
    pages: current.mode ? undefined : current.pages
  };
};

const validate = () => props.tasks.every(task => {
  const current = option(task);
  if (current.mode) {
    if (current.start !== null && current.end !== null && current.start > current.end) {
      ElMessage.warning(`${task.name} 的结束页不能小于起始页`);
      return false;
    }
    return true;
  }
  if (!current.pages) {
    ElMessage.warning(`请填写 ${task.name} 的指定页码，例如 1,3-5`);
    return false;
  }
  if (!/^[\d,，\-\s]+$/.test(current.pages)) {
    ElMessage.warning(`${task.name} 的页码格式不正确，示例：1,3-5`);
    return false;
  }
  return true;
});

const saveHandle = async () => {
  if (!validate()) return;
  btnDisabled.value = true;
  btnLoading.value = true;
  try {
    const results = await Promise.all(
      props.tasks.map(task => ToolOfficeP2WConfigApi(buildConfig(task)))
    );
    const failed = results.find((result: any) => result?.code !== 100);
    if (failed) {
      ElMessage.error(failed.message || '配置保存失败，请稍后重试');
      return;
    }
    emit('saved', JSON.parse(JSON.stringify(localOptions)));
    emit('update:visible', false);
    ElNotification({ title: '提示', message: '配置已保存，可在列表中开始转换', type: 'success' });
  } catch {
    ElMessage.error('配置保存失败，请稍后重试');
  } finally {
    btnDisabled.value = false;
    btnLoading.value = false;
  }
};
</script>

<style>
.pdf-config-dialog .el-dialog__header {
  padding: 18px 24px;
  margin-right: 0;
  border-bottom: 1px solid #ebeef5;
}

.pdf-config-dialog .el-dialog__body {
  padding: 20px 24px 8px;
  background: #f5f7fa;
}

.pdf-config-dialog .el-dialog__footer {
  padding: 14px 24px;
  border-top: 1px solid #ebeef5;
  background: #fff;
}

.pdf-config-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pdf-config-header-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  color: #fff;
  font-size: 19px;
  background: linear-gradient(135deg, #409eff, #337ecc);
}

.pdf-config-subtitle {
  margin-top: 3px;
  color: #909399;
  font-size: 14px;
}

.pdf-config-body {
  text-align: left;
}

.pdf-config-tip {
  margin-bottom: 14px;
}

.pdf-config-row {
  padding-right: 4px;
}

.pdf-config-card {
  margin-bottom: 12px;
  padding: 16px 18px;
  border: 1px solid #e4e7ed;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
}

.pdf-config-card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px dashed #ebeef5;
}

.pdf-config-file-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 36px;
  height: 36px;
  border-radius: 8px;
  color: #409eff;
  font-size: 18px;
  background: #ecf5ff;
}

.pdf-config-file-main {
  min-width: 0;
  flex: 1;
}

.pdf-config-file-name {
  overflow: hidden;
  color: #303133;
  font-size: 14px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pdf-config-file-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 7px;
}

.pdf-config-form {
  padding-top: 16px;
}

.pdf-config-label-hint {
  margin-left: 6px;
  color: #a8abb2;
  font-size: 12px;
  font-weight: 400;
}

.pdf-config-mode {
  display: flex;
  width: 100%;
}

.pdf-config-mode .el-radio-button {
  flex: 1;
}

.pdf-config-mode .el-radio-button__inner {
  width: 100%;
}

.pdf-config-range {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  width: 100%;
}

.pdf-config-range-text {
  color: #606266;
  font-size: 14px;
  white-space: nowrap;
}

.pdf-config-page-number {
  flex: 1 1 120px;
  min-width: 120px;
  width: auto;
}

.pdf-config-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
