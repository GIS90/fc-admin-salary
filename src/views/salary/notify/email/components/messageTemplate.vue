<template>
  <el-dialog
      :model-value="props.visible"
      :fullscreen="fullView"
      v-bind="dgField"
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
                  {{ SalaryMessageTemplateTip.titleLevel }}
                </div>
              </el-form-item>
              <el-form-item label="表格方向" prop="tableDirection">
                <el-select v-model="form.tableDirection" v-bind="selectSingleField" :placeholder="templatePlace.tableDirection"
                           :loading="optionsLoading" :disabled="btnDisabled">
                  <el-option v-for="item in directionOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <div class="el-form-item-msg">
                  {{ SalaryMessageTemplateTip.tableDirection }}
                </div>
              </el-form-item>
              <el-form-item label="单元格宽度" prop="cellWidth">
                <el-input-number v-model="form.cellWidth" v-bind="inputNumberField" class="full-width"
                                   :min="cellWidthField.min" :max="cellWidthField.max" :step="cellWidthField.step"
                                   :disabled="btnDisabled" />
                <div class="el-form-item-msg">
                  {{ SalaryMessageTemplateTip.cellWidth }}
                </div>
              </el-form-item>
              <el-form-item label="单元格高度" prop="cellHeight">
                <el-input-number v-model="form.cellHeight" v-bind="inputNumberField" class="full-width"
                                   :min="cellHeightField.min" :max="cellHeightField.max" :step="cellHeightField.step"
                                   :disabled="btnDisabled" />
                <div class="el-form-item-msg">
                  {{ SalaryMessageTemplateTip.cellHeight }}
                </div>
              </el-form-item>
              <el-form-item label="工资项名加粗" prop="labelBold">
                <el-switch v-model="form.labelBold" :disabled="btnDisabled" />
                <div class="el-form-item-msg">
                  {{ SalaryMessageTemplateTip.labelBold }}
                </div>
              </el-form-item>
              <el-form-item label="内容字号" prop="contentFontSize">
                <el-input-number v-model="form.contentFontSize" v-bind="inputNumberField" class="full-width"
                                   :min="contentFontSizeField.min" :max="contentFontSizeField.max" :step="contentFontSizeField.step"
                                   :disabled="btnDisabled" />
                <div class="el-form-item-msg">
                  {{ SalaryMessageTemplateTip.contentFontSize }}
                </div>
              </el-form-item>
              <el-form-item label="结束语字号" prop="endingFontSize">
                <el-input-number v-model="form.endingFontSize" v-bind="inputNumberField" class="full-width"
                                   :min="endingFontSizeField.min" :max="endingFontSizeField.max" :step="endingFontSizeField.step"
                                   :disabled="btnDisabled" />
                <div class="el-form-item-msg">
                  {{ SalaryMessageTemplateTip.endingFontSize }}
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
              <div class="preview-table-wrapper">
                <table v-if="isHorizontal" class="preview-table">
                  <thead>
                    <tr>
                      <th v-for="(item, index) in previewHorizontalRows" :key="index" :style="previewLabelStyle">
                        {{ item.label }}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td v-for="(item, index) in previewHorizontalRows" :key="index" :style="previewCellStyle">
                        {{ item.value }}
                      </td>
                    </tr>
                  </tbody>
                </table>
                <table v-else class="preview-table">
                  <tbody>
                    <tr v-for="(item, index) in previewRows" :key="index">
                      <td :style="previewLabelStyle" class="preview-cell-label">{{ item.label }}</td>
                      <td :style="previewCellStyle">{{ item.value }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div v-if="isHorizontal && previewMoreCount > 0" class="preview-more">
                另有 {{ previewMoreCount }} 列，发送时完整展示
              </div>
              <template v-if="form.ending">
                <hr class="preview-hr" />
                <div class="preview-ending" :style="previewEndingStyle">{{ form.ending }}</div>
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
import {
  dialogField, formField, inputNumberField, selectSingleField, textAreaField
} from '@/utils/attrs/field';
import publicLength from '@/utils/attrs/length';
import publicPlaceHolder from '@/utils/attrs/place';
import { SalaryMessageTemplateTip } from '@/utils/attrs/tip';
import type { EmailMessageTemplateModel } from '@/models/salaryModel';

const TABLE_DIRECTION_ROW = 'ROW';

type DetailApi = () => Promise<{
  code: number;
  data?: (EmailMessageTemplateModel & {
    title_level?: string;
    table_direction?: string;
    cell_width?: number;
    cell_height?: number;
    label_bold?: boolean;
    content_font_size?: number;
    ending_font_size?: number;
  }) | null;
}>;
type SaveApi = (params: EmailMessageTemplateModel) => Promise<{ code: number }>;

const props = defineProps({
  visible: { type: Boolean, required: true, default: false },
  detailApi: { type: Function, required: true },
  saveApi: { type: Function, required: true },
  title: { type: String, default: '消息模板配置' },
  platformName: { type: String, default: '邮件' },
  successMessage: { type: String, default: '消息模板配置已保存' },
});
const cellWidthField = reactive({
  min: 40,
  max: 400,
  step: 10
});
const cellHeightField = reactive({
  min: 20,
  max: 120,
  step: 5
});
const contentFontSizeField = reactive({
  min: 10,
  max: 24,
  step: 1
});
const endingFontSizeField = reactive({
  min: 10,
  max: 24,
  step: 1
});
const emit = defineEmits(['update:visible']);

const dgConfigField = reactive({ title: props.title, width: '85%', top: '2%' });
const dgField = { ...dialogField, ...dgConfigField };
const templateLength = publicLength.salaryMessageTemplateModel;
const templatePlace = publicPlaceHolder.salaryMessageTemplateModel;
const fullView = ref(dgField.fullScreen);
const fullViewText = ref('全屏');

const formRef = ref<FormInstance>();
const form = reactive<EmailMessageTemplateModel>({
  titleLevel: '###',
  tableDirection: TABLE_DIRECTION_ROW,
  cellWidth: 120,
  cellHeight: 32,
  labelBold: false,
  contentFontSize: 12,
  endingFontSize: 12,
  ending: ''
});
const rules: FormRules = {
  titleLevel: [{ required: true, message: '请选择标题级别', trigger: 'change' }],
  tableDirection: [{ required: true, message: '请选择表格方向', trigger: 'change' }],
  cellWidth: [{ required: true, message: '请输入单元格宽度', trigger: 'blur' }],
  cellHeight: [{ required: true, message: '请输入单元格高度', trigger: 'blur' }],
  contentFontSize: [{ required: true, message: '请输入内容字号', trigger: 'blur' }],
  endingFontSize: [{ required: true, message: '请输入结束语字号', trigger: 'blur' }]
};

const levelOptions = ref<Array<{ label: string; value: string }>>([]);
const directionOptions = ref<Array<{ label: string; value: string }>>([]);
const optionsLoading = ref(false);
const optionsLoaded = ref(false);
const btnDisabled = ref(false);
const btnLoading = ref(false);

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
  const value = String(form.titleLevel || '');
  const hashLevel = (value.match(/#/g) || []).length;
  const numberLevel = Number(value.replace(/\D/g, '')) || 0;
  const level = hashLevel || numberLevel || 3;
  const fontSize = Math.max(15, 30 - level * 2);
  return { fontSize: `${fontSize}px` };
});
const isHorizontal = computed(() => (form.tableDirection || TABLE_DIRECTION_ROW) === TABLE_DIRECTION_ROW);
const previewHorizontalRows = computed(() => previewRows.slice(0, 5));
const previewMoreCount = computed(() => Math.max(0, previewRows.length - previewHorizontalRows.value.length));
const previewCellStyle = computed(() => ({
  minWidth: `${Number(form.cellWidth) || 120}px`,
  height: `${Number(form.cellHeight) || 32}px`,
  fontSize: `${Number(form.contentFontSize) || 12}px`
}));
const previewLabelStyle = computed(() => ({
  ...previewCellStyle.value,
  fontWeight: form.labelBold ? 'bold' : 'normal'
}));
const previewEndingStyle = computed(() => ({
  fontSize: `${Number(form.endingFontSize) || 12}px`
}));

const fetchOptions = async () => {
  if (optionsLoaded.value) return;
  optionsLoading.value = true;
  try {
    const [levelResponse, directionResponse] = await Promise.all([
      DictEnumOptionApi({ name: 'salary-title-level' }),
      DictEnumOptionApi({ name: 'salary-table-direction' })
    ]);
    levelOptions.value = (levelResponse.data || []) as Array<{ label: string; value: string }>;
    directionOptions.value = (directionResponse.data || []) as Array<{ label: string; value: string }>;
    optionsLoaded.value = true;
  } finally {
    optionsLoading.value = false;
  }
};

const fetchDetail = async () => {
  await fetchOptions();
  const response = await (props.detailApi as DetailApi)();
  if (response.code === 100 && response.data) {
    const data = response.data;
    form.titleLevel = data.titleLevel || data.title_level || '###';
    form.tableDirection = data.tableDirection || data.table_direction || TABLE_DIRECTION_ROW;
    form.cellWidth = Number(data.cellWidth ?? data.cell_width ?? 120);
    form.cellHeight = Number(data.cellHeight ?? data.cell_height ?? 32);
    form.labelBold = data.labelBold ?? data.label_bold ?? false;
    form.contentFontSize = Number(data.contentFontSize ?? data.content_font_size ?? 12);
    form.endingFontSize = Number(data.endingFontSize ?? data.ending_font_size ?? 12);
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
      tableDirection: form.tableDirection,
      cellWidth: Number(form.cellWidth),
      cellHeight: Number(form.cellHeight),
      labelBold: form.labelBold,
      contentFontSize: Number(form.contentFontSize),
      endingFontSize: Number(form.endingFontSize),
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
.preview-table-wrapper { overflow-x: auto; }
.preview-table { border-collapse: collapse; table-layout: auto; }
.preview-table th, .preview-table td {
  padding: 6px 8px;
  border: 1px solid var(--el-border-color);
  color: var(--el-text-color-regular);
  font-size: 12px;
  text-align: left;
  word-break: break-all;
}
.preview-table th { background: var(--el-fill-color); color: var(--el-text-color-secondary); }
.preview-cell-label { color: var(--el-text-color-secondary); }
.preview-more { margin-top: 8px; font-size: 12px; color: var(--el-text-color-secondary); }
.preview-hr { height: 0; margin: 18px 0 10px; border: none; border-top: 1px solid var(--el-border-color); }
.preview-ending {
  margin-top: 10px;
  font-size: 13px;
  line-height: 1.8;
  color: var(--el-text-color-secondary);
  word-break: break-all;
}
</style>
