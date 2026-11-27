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
              <span class="panel-desc">配置{{ props.platformName }}通知消息的展示格式</span>
            </div>
            <el-form ref="formRef" :model="form" :rules="rules" v-bind="formField" class="template-form">
              <el-form-item label="标题级别" prop="titleLevel">
                <el-select v-model="form.titleLevel" v-bind="selectSingleField" :placeholder="templatePlace.titleLevel"
                           :loading="optionsLoading" :disabled="btnDisabled">
                  <el-option v-for="item in levelOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <div class="el-form-item-msg">
                    标题级别来自数据字典（salary-title-level），按字符串存储。
                </div>
              </el-form-item>
              <el-form-item label="明细圆点标识" prop="detailDot">
                <el-switch v-model="form.detailDot" active-text="显示" inactive-text="不显示" :disabled="btnDisabled" />
                <div class="el-form-item-msg">
                    开启后每条明细内容前会显示“- ”标识。
                </div>
              </el-form-item>
              <el-form-item label="结束语" prop="ending">
                <el-input v-model.trim="form.ending" v-bind="textAreaField" :maxlength="templateLength.ending"
                          :placeholder="templatePlace.ending" :disabled="btnDisabled" />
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
              <template v-if="form.ending">
                <hr class="preview-hr" />
                <div class="preview-ending">{{ form.ending }}</div>
              </template>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
    <template #footer>
      <div class="my-dialog-footer">
        <el-button :disabled="btnDisabled" @click="closeDialog">取 消</el-button>
        <el-button :disabled="btnDisabled" :loading="btnLoading" type="primary" @click="saveHandle">保 存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { DictEnumOptionApi } from '@/api/modules/common';
import { dialogField, formField, selectSingleField, textAreaField } from '@/utils/attrs/field';
import publicLength from '@/utils/attrs/length';
import publicPlaceHolder from '@/utils/attrs/place';

interface MessageTemplateModel {
  titleLevel: string;
  detailDot: boolean;
  ending: string;
}

type DetailApi = () => Promise<{
  code: number;
  data?: (MessageTemplateModel & { title_level?: string; detail_dot?: boolean }) | null;
}>;
type SaveApi = (params: MessageTemplateModel) => Promise<{ code: number }>;

const props = defineProps({
  visible: { type: Boolean, required: true, default: false },
  detailApi: { type: Function, required: true },
  saveApi: { type: Function, required: true },
  title: { type: String, default: '消息模板配置' },
  platformName: { type: String, default: '' },
  successMessage: { type: String, default: '消息模板配置已保存' }
});
const emit = defineEmits(['update:visible']);

const dgConfigField = reactive({ title: props.title, width: '85%', top: '3%' });
const dgField = { ...dialogField, ...dgConfigField };
const templateLength = publicLength.salaryMessageTemplateModel;
const templatePlace = publicPlaceHolder.salaryMessageTemplateModel;
const fullView = ref(dgField.fullScreen);
const fullViewText = ref('全屏');

const formRef = ref<FormInstance>();
const form = reactive<MessageTemplateModel>({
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
const btnDisabled = ref(false); // 禁用
const btnLoading = ref(false); // 加载中

const previewTitle = '2026年11月工资明细';
const previewRows = [
  { label: '姓名', value: '张三' },
  { label: '部门', value: '研发中心' },
  { label: '岗位', value: '全栈开发工程师' },
  { label: '岗位级别', value: 'P7' },
  { label: '基本工资', value: '55,555.00' },
  { label: '绩效工资', value: '33,333.00' },
  { label: '其他补贴工资', value: '11,111.00' },
  { label: '应发工资', value: '99,999.00' },
  { label: '保险缴纳（扣减项）', value: '10,000.00' },
  { label: '公积金缴纳（扣减项）', value: '10,000.00' },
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
  const response = await (props.detailApi as DetailApi)();
  if (response.code === 100 && response.data) {
    const data = response.data;
    form.titleLevel = data.titleLevel || data.title_level || '###';
    form.detailDot = data.detailDot ?? data.detail_dot ?? true;
    form.ending = data.ending || '';
  }
};

const saveHandle = async () => {
  if (!formRef.value) return;
  await formRef.value.validate();
  btnDisabled.value = true;
  btnLoading.value = true;
  try {
    const response = await (props.saveApi as SaveApi)({
      titleLevel: form.titleLevel,
      detailDot: form.detailDot,
      ending: form.ending
    });
    if (response.code === 100) {
      ElMessage.success(props.successMessage);
      closeDialog();
    }
  } finally {
    btnDisabled.value = false;
    btnLoading.value = false;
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
.preview-hr { height: 0; margin: 18px 0 10px; border: none; border-top: 1px solid var(--el-border-color); }
.preview-ending {
  margin-top: 10px;
  font-size: 13px;
  line-height: 1.8;
  color: var(--el-text-color-secondary);
  word-break: break-all;
}
</style>
