<template>
  <el-dialog
      :model-value="props.visible"
      :width="dgField.width"
      :fullscreen="fullView"
      :top="dgField.top"
      :modal="dgField.modal"
      :lock-scroll="dgField.lockScroll"
      :open-delay="dgField.openDelay"
      :close-delay="dgField.closeDelay"
      :close-on-click-modal="dgField.closeOnClickModal"
      :close-on-press-escape="dgField.closeOnPressEscape"
      :show-close="dgField.showClose"
      :draggable="dgField.draggable"
      :overflow="dgField.overflow"
      :center="dgField.center"
      :align-center="dgField.alignCenter"
      @open="openDialog"
      @close="closeDialog"
  >
    <template #header>
      <div class="my-dialog-header">
        <div class="my-dialog-header-title">{{ dgField.title }}</div>
        <div class="my-dialog-header-icon">
          <el-tooltip effect="dark" :content="fullViewText" placement="top">
            <el-button link class="margin-right-15px" icon="FullScreen" @click="fullScreen" />
          </el-tooltip>
          <el-tooltip effect="dark" content="关闭" placement="top">
            <el-button link icon="Close" @click="closeDialog" />
          </el-tooltip>
        </div>
      </div>
    </template>
    <div class="my-dialog-body">
      <el-row :gutter="20">
        <el-col :span="12">
          <div class="template-panel">
            <div class="panel-header">
              <span class="panel-title">配置</span>
              <span class="panel-desc">配置钉钉通知消息的展示格式</span>
            </div>
            <el-form ref="formRef" :model="form" :rules="rules" label-width="120px" class="template-form">
              <el-form-item label="标题级别" prop="titleLevel">
                <el-select v-model="form.titleLevel" placeholder="请选择标题级别" filterable style="width: 100%"
                           :loading="optionsLoading">
                  <el-option v-for="item in levelOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <div class="field-tip">标题级别来自数据字典（salary-title-level），按字符串存储。</div>
              </el-form-item>
              <el-form-item label="明细圆点标识" prop="detailDot">
                <el-switch v-model="form.detailDot" active-text="显示" inactive-text="不显示" />
                <div class="field-tip">开启后每条明细内容前会显示“- ”标识。</div>
              </el-form-item>
              <el-form-item label="结束语" prop="ending">
                <el-input v-model="form.ending" type="textarea" :rows="4" maxlength="255" show-word-limit
                          placeholder="请输入结束语，最多255字符" />
              </el-form-item>
            </el-form>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="template-panel preview-panel">
            <div class="panel-header">
              <span class="panel-title">预览效果</span>
              <el-tag effect="plain" type="primary">示例数据</el-tag>
            </div>
            <div class="preview-box">
              <div class="preview-title-row">
                <span class="preview-level-tag">{{ form.titleLevel || '###' }}</span>
                <span class="preview-title" :style="previewTitleStyle">{{ previewTitle }}</span>
              </div>
              <div class="preview-divider"></div>
              <div class="preview-detail-list">
                <div v-for="(item, index) in previewRows" :key="index" class="preview-detail-row">
                  <span v-if="form.detailDot" class="preview-dot">•</span>
                  <span class="preview-detail-label">{{ item.label }}：</span>
                  <span>{{ item.value }}</span>
                </div>
              </div>
              <div v-if="form.ending" class="preview-ending">{{ form.ending }}</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
    <template #footer>
      <div class="my-dialog-footer">
        <el-button @click="closeDialog">取 消</el-button>
        <el-button type="primary" :loading="saving" @click="saveHandle">保 存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { DictEnumOptionApi } from '@/api/modules/common';
import { dialogField } from '@/utils/attrs/field';
import {
  SalaryNotifyDtalkMessageTemplateApi,
  SalaryNotifyDtalkMessageTemplateSaveApi
} from '@/api/modules/salaryNotify';
import type { DtalkMessageTemplateModel } from '@/models/salaryModel';

const props = defineProps({
  visible: { type: Boolean, required: true, default: false }
});
const emit = defineEmits(['update:visible']);

const dgConfigField = reactive({ title: '消息模板配置', width: '85%', top: '3%' });
const dgField = { ...dialogField, ...dgConfigField };
const fullView = ref(dgField.fullScreen);
const fullViewText = ref('全屏');

const formRef = ref<FormInstance>();
const form = reactive<DtalkMessageTemplateModel>({
  titleLevel: '###',
  detailDot: true,
  ending: ''
});
const rules: FormRules = {
  titleLevel: [{ required: true, message: '请选择标题级别', trigger: 'change' }]
};

const levelOptions = ref<Array<{ label: string; value: string }>>([]);
const optionsLoading = ref(false);
const optionsLoaded = ref(false);
const saving = ref(false);

const previewTitle = '2026年11月工资明细';
const previewRows = [
  { label: '姓名', value: '张三' },
  { label: '部门', value: '研发中心' },
  { label: '岗位', value: '全栈开发工程师' },
  { label: '基本工资', value: '55,555.00' },
  { label: '绩效工资', value: '33,333.00' },
  { label: '其他补贴工资', value: '11,111.00' },
  { label: '应发工资', value: '99,999.00' },
  { label: '保险缴纳', value: '10,000.00' },
  { label: '公积金缴纳', value: '10,000.00' },
  { label: '实发工资', value: '79,999.00' }
];

const previewTitleStyle = computed(() => {
  const level = Number((form.titleLevel || '').replace(/\D/g, '')) || 3;
  const fontSize = Math.max(15, 27 - level * 2);
  return { fontSize: `${fontSize}px` };
});

const fetchLevelOptions = async () => {
  if (optionsLoaded.value) return;
  optionsLoading.value = true;
  try {
    const response = await DictEnumOptionApi({ name: 'salary-title-level' });
    levelOptions.value = (response.data || []) as Array<{ label: string; value: string }>;
    optionsLoaded.value = true;
  } finally {
    optionsLoading.value = false;
  }
};

const fetchDetail = async () => {
  await fetchLevelOptions();
  const response = await SalaryNotifyDtalkMessageTemplateApi();
  if (response.code === 100 && response.data) {
    const data = response.data as DtalkMessageTemplateModel & {
      title_level?: string;
      detail_dot?: boolean;
    };
    form.titleLevel = data.titleLevel || data.title_level || '###';
    form.detailDot = data.detailDot ?? data.detail_dot ?? true;
    form.ending = data.ending || '';
  }
};

const saveHandle = async () => {
  if (!formRef.value) return;
  await formRef.value.validate();
  saving.value = true;
  try {
    const response = await SalaryNotifyDtalkMessageTemplateSaveApi({
      titleLevel: form.titleLevel,
      detailDot: form.detailDot,
      ending: form.ending
    });
    if (response.code === 100) {
      ElMessage.success('消息模板配置已保存');
      closeDialog();
    }
  } finally {
    saving.value = false;
  }
};

function closeDialog() {
  emit('update:visible', false);
}

function fullScreen() {
  fullView.value = !fullView.value;
}

function openDialog() {
  fetchDetail();
}

watch(fullView, (value) => {
  fullViewText.value = value ? '取消全屏' : '全屏';
}, { immediate: true });
</script>

<style scoped>
.template-panel {
  height: 100%;
  padding: 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  background: var(--el-fill-color-blank);
}
.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}
.panel-title { font-size: 16px; font-weight: 600; color: var(--el-text-color-primary); }
.panel-desc { font-size: 14px; color: var(--el-text-color-secondary); }
.field-tip { margin-top: 4px; font-size: 12px; line-height: 1.5; color: var(--el-text-color-secondary); }
.preview-panel { display: flex; flex-direction: column; }
.preview-box {
  flex: 1;
  min-height: 330px;
  padding: 20px;
  border-radius: 6px;
  background: var(--el-fill-color-light);
}
.preview-title-row { display: flex; align-items: center; gap: 10px; }
.preview-level-tag {
  padding: 2px 6px;
  border-radius: 4px;
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
  font-family: Consolas, Monaco, monospace;
  font-size: 12px;
}
.preview-title { font-weight: 700; color: var(--el-text-color-primary); word-break: break-all; }
.preview-divider { height: 1px; margin: 14px 0; background: var(--el-border-color); }
.preview-detail-list { display: flex; flex-direction: column; gap: 6px; }
.preview-detail-row {
  display: flex;
  align-items: flex-start;
  font-size: 13px;
  line-height: 1.8;
  color: var(--el-text-color-regular);
  word-break: break-all;
}
.preview-dot { margin-right: 6px; color: var(--el-color-primary); font-weight: 700; }
.preview-detail-label { color: var(--el-text-color-secondary); }
.preview-ending {
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid var(--el-border-color);
  font-size: 13px;
  line-height: 1.8;
  color: var(--el-text-color-secondary);
  word-break: break-all;
}
</style>
