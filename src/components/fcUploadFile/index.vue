<template>
  <el-dialog
      :model-value="props.visible"
      :fullscreen="fullView"
      v-bind="dgField"
      @open="handleOpen"
      @close="handleClose"
  >
    <!--dialog header-->
    <template #header>
      <div class="my-dialog-header">
        <div class="my-dialog-header-title">{{ dgField.title }}</div>
        <div class="my-dialog-header-icon">
          <el-tooltip effect="dark" :content="fullViewText" placement="top">
            <el-icon @click="fullScreen" class="margin-right-15px">
              <FullScreen />
            </el-icon>
          </el-tooltip>
          <el-tooltip effect="dark" content="关闭" placement="top">
            <el-icon @click="handleClose">
              <Close />
            </el-icon>
          </el-tooltip>
        </div>
      </div>
    </template>

    <!--dialog body-->
    <div class="my-dialog-body dialog-content-center">
      <el-upload
          ref="uploadRef"
          :accept="uploadAccept()"
          :file-list="fileList"
          list-type="text"
          :auto-upload="uploadAttrs.autoUpload"
          :limit="uploadAttrs.limit"
          drag
          :multiple="uploadAttrs.multiple"
          :disabled="uploadAttrs.disabled"
          :on-remove="uploadRemove"
          :on-change="uploadChange"
          :on-exceed="uploadExceed"
      >
        <el-icon class="el-upload-icon"><UploadFilled /></el-icon>

        <template #tip>
          <!-- 文件类型 -->
          <div v-if="['1', '2', '3', '4', '7', '8'].includes(props.uploadType)" class="upload-tip">
            <div class="upload-tip__head">
              <el-icon><InfoFilled /></el-icon>
              <span>上传说明</span>
            </div>
            <p class="upload-tip__hint">
              <el-icon><UploadFilled /></el-icon>
              拖拽或者点击上传
            </p>
            <!-- 提示说明 支持html显示-->
            <p class="upload-tip__desc" v-html="getUploadTip()" />
            <ul class="upload-tip__list">
              <li>
                <span class="upload-tip__label">上传文件数量</span>
                <span class="upload-tip__value">{{ fileList.length }} / {{ uploadAttrs.limit > 0 ? uploadAttrs.limit : '不限' }}</span>
              </li>
              <li>
                <span class="upload-tip__label">单个文件大小</span>
                <span class="upload-tip__value">≤ {{ uploadAttrs.fileSizeMax }} MB</span>
              </li>
              <li v-if="props.uploadType === '3'">
                <span class="upload-tip__label">PDF最大页数</span>
                <span class="upload-tip__value">≤ {{ uploadAttrs.pdfPageMax }} 页</span>
              </li>
            </ul>
          </div>
          <el-divider v-show="fileList.length > 0" content-position="left">
            <el-icon><Menu /></el-icon>
            <span style="margin-left: 4px;">文件列表</span>
          </el-divider>
        </template>
      </el-upload>

      <div v-if="uploadTotal > 0" class="upload-progress">
        <el-progress v-bind="pgField" :percentage="uploadPercent" :format="progressFormat" />
      </div>
    </div>

    <!-- dialog footer -->
    <template #footer>
      <div class="my-dialog-footer">
        <el-checkbox v-model="uploadSuccessAutoClose" class="dialog-footer-auto-close" @change="changeAutoClose">是否上传成功后关闭</el-checkbox>
        <el-button v-show="fileList.length>0" :disabled="btnDisabled" @click="handleClear">
          清空
        </el-button>
        <el-button :disabled="btnDisabled" @click.prevent.stop="handleClose">
          取消
        </el-button>
        <el-button type="primary" :disabled="btnDisabled" :loading="btnLoading" @click="submitUpload">
          上传
        </el-button>
      </div>
    </template>

  </el-dialog>
</template>

<script setup lang='ts'>
/* eslint-disable */
// @ts-nocheck  // 禁用整个文件的TypeScript检查

import { ref, reactive, defineProps, defineEmits, watch, onMounted } from 'vue';
import { ElNotification } from 'element-plus';
import { dialogField, progressField } from "@/utils/attrs/field";
import { SysConfigXtcsKeysApi } from "@/api/modules/common";
import { UploadFileApi } from "@/api/modules/common";

const uploadRef = ref(null);
const emit = defineEmits(['update:visible', 'reFetchTableData']);
const props = defineProps({
  visible: {
    type: Boolean,
    required: true,
    default: false
  },
  uploadDialogTitle: {
    type: String,
    required: false,
    default: "文件上传"
  },
  // --------------------------------------------------- //
  // 上传文件类型[依据功能定制化]：                           //
  //     1：工具->文档工具->表格合并                         //
  //     2：工具->文档工具->表格拆分                         //
  //     3：工具->文档工具->PDF转WORD                       //
  //     4：工资->消息通知->钉钉                            //
  //     7：工资->消息通知->企业微信                        //
  //     8：工资->消息通知->邮件群发                        //
  // --------------------------------------------------- //
  uploadType: {
    type: String,
    required: true,
    default: "1"
  }
})

const dgConfigField = reactive({
  title: props.uploadDialogTitle,
  width: "55%",
  top: "3%",
  closeOnPressEscape: false,
  closeOnClickModal: false,
});
const dgField = {...dialogField, ...dgConfigField}; // DIALOG属性
const fullView = ref(dgField.fullScreen); // 全屏控制
const fullViewText = ref('全屏');
const btnDisabled = ref(false); // 禁用
const btnLoading = ref(false); // 加载中
const fileList = ref([]);  // 文件列表
const uploadSuccessAutoClose = ref(true);  // 上传成功后是否自动关闭

// 顺序上传进度条属性，与 PDF转WORD 列表保持一致
const pgField = { ...progressField, ...{
  strokeWidth: 14,
  striped: true,
  stripedFlow: true,
} };
const uploadTotal = ref(0);
const uploadProcessed = ref(0);
const uploadSuccessCount = ref(0);
const uploadPercent = ref(0);

const progressFormat = (percentage: number) => {
  return `已处理 ${uploadProcessed.value}/${uploadTotal.value}，成功 ${uploadSuccessCount.value}（${percentage}%）`;
};

const resetUploadProgress = () => {
  uploadTotal.value = 0;
  uploadProcessed.value = 0;
  uploadSuccessCount.value = 0;
  uploadPercent.value = 0;
};

// 全屏Text侦听器
watch(fullView, (value) => {
  fullViewText.value = value ? "取消全屏" : "全屏";
}, { immediate: true });

// 全屏
function fullScreen() {
  fullView.value = !fullView.value;
}

// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
//              ↑Dialog通用配置         ↓定制化方法
// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
const uploadAttrs = reactive({
  multiple: true, // 是否支持多选文件
  autoUpload: false, // 是否自动上传文件
  limit: parseInt(import.meta.env.VITE_VUE_APP_UPLOAD_FILES_LIMIT ?? 20), // 允许上传文件的最大数量, 0无限制
  fileSizeMax: 10, // 单个文件大小限制（MB），系统参数 UPLOAD-FILE-SIZE-MAX
  pdfPageMax: 500, // PDF文件上传最大页数，系统参数 UPLOAD-PDF-PAGE-MAX
  disabled: false
});

// upload tip内容，支持html
const getUploadTip = () => {
  if (["1", "2", "4", "7", "8"].includes(props.uploadType)) {
    return '<strong>提示</strong>：支持<span class="info_red_weight">.xls</span>、<span class="info_red_weight">.xlsx</span>格式文件上传，.xls格式文件条数最大支持为<strong>65535</strong>行，超出请上传.xlxs格式数据。'
  } else if (props.uploadType === "3") {
    return '<strong>提示</strong>：仅支持<span class="info_red_weight">.pdf</span>格式文件上传。'
  }  else {
    return '<strong>暂无其他说明</strong>'
  }
};

// 上传文件的类型
const uploadAccept = () => {
  if (["1", "2", "4", "7", "8"].includes(props.uploadType)) {
    return '.xls,.xlsx'
  }  else if (props.uploadType === "3") {
    return '.pdf'
  } else {
    return ''
  }
};

// 手动清空文件
const handleClose = () => {
  fileList.value = [];
  uploadRef.value?.clearFiles();
  resetUploadProgress();
  emit('update:visible', false);
};

const handleOpen = () => {
  // 文件列表
  fileList.value = [];
  resetUploadProgress();
  // localStore读取设置是否上传成功后自动关闭
  uploadSuccessAutoClose.value = localStorage.getItem('uploadSuccessAutoClose') === "true";
};

onMounted(() => {
  onMountedApi();
});

// 请求数据API
const onMountedApi = async () => {
  try {
    const response = await SysConfigXtcsKeysApi({
      keys: ['UPLOAD-FILE-MAX', 'UPLOAD-FILE-SIZE-MAX', 'UPLOAD-PDF-PAGE-MAX']
    });
    const data = (response as { data: Record<string, string> })?.data || {};
    const count = Number(data['UPLOAD-FILE-MAX']);
    const size = Number(data['UPLOAD-FILE-SIZE-MAX']);
    const pages = Number(data['UPLOAD-PDF-PAGE-MAX']);
    if (count > 0) uploadAttrs.limit = count;
    if (size > 0) uploadAttrs.fileSizeMax = size;
    if (pages > 0) uploadAttrs.pdfPageMax = pages;
  } catch (e) {
    // 参数未配置或请求失败时保持默认限制
  }
};

// 仅清空文件列表，保留当前上传进度展示
const clearFileList = () => {
  fileList.value = []
  uploadRef.value?.clearFiles();
};

// 手动清空上传文件
const handleClear = () => {
  clearFileList();
  resetUploadProgress();
};

// 取消上传
const cancelUpload = () => {
  uploadRef.value?.abort()
};

// 文件上传超过限制的hook
const uploadExceed = (files, UploadFiles) => {
  ElNotification({
    title: "提示",
    message: "文件数量超过上传最大限制",
    type: "warning",
    duration: 2 * 1000
  });
};

// 文件移除列表成功的hook
const uploadRemove = (uploadFile, uploadFiles) => {
  fileList.value = uploadFiles;
  ElNotification({
    title: "提示",
    message: uploadFile?.name ? uploadFile.name + '移除列表成功' : '文件移除列表成功',
    type: "success",
    duration: 2 * 1000
  });
};

// 文件上个数发生改变的hook
const uploadChange = (uploadFile, uploadFiles) => {
  fileList.value = uploadFiles
};

// 手动上传的hook
const submitUpload = async () => {
  // 无上传文件
  if (fileList.value.length < 1) {
    ElNotification({
      title: "提示",
      message: "请选择需要上传的文件",
      type: "warning",
      duration: 2 * 1000
    });
    return false
  }
  // 超过文件上传限制
  if (uploadAttrs.limit > 0 && fileList.value.length > uploadAttrs.limit) {
    ElNotification({
      title: "提示",
      message: "文件数量超过上传最大限制",
      type: "warning",
      duration: 2 * 1000
    });
    return false
  }

  // 更改状态
  uploadAttrs.disabled = true;
  btnDisabled.value = true;
  btnLoading.value = true;

  // 后端 /api/upload 为单文件上传接口，多文件依次上传
  const total = fileList.value.length;
  uploadTotal.value = total;
  uploadProcessed.value = 0;
  uploadSuccessCount.value = 0;
  uploadPercent.value = 0;
  try {
    for (const file of fileList.value) {
      const uploadForm = new FormData();
      uploadForm.append("upload_type", props.uploadType);
      uploadForm.append("file", file.raw);
      try {
        const response = await UploadFileApi(uploadForm);
        if (response.code === 100) {
          uploadSuccessCount.value += 1;
        }
      } catch (error) {
        // 失败信息由全局响应拦截器提示，此处继续上传余下文件
      } finally {
        uploadProcessed.value += 1;
        uploadPercent.value = Math.round((uploadProcessed.value / uploadTotal.value) * 100);
      }
    }

    if (uploadSuccessCount.value > 0) {
      ElNotification({
        title: "提示",
        message: total > 1 ? `文件上传完成：成功${uploadSuccessCount.value}个，失败${total - uploadSuccessCount.value}个` : "文件上传成功",
        type: uploadSuccessCount.value === total ? "success" : "warning"
      });
      clearFileList();
      // 成功上传后设置自动关闭
      if (uploadSuccessAutoClose.value) {
        setTimeout(() => {
          emit("update:visible", false); // 关闭
          emit("reFetchTableData", true); // 刷新数据
        }, 1500)
      }
    }
  } finally {
    uploadAttrs.disabled = false;
    btnDisabled.value = false;
    btnLoading.value = false;
  }
};

const changeAutoClose= (value: boolean) => {
  uploadSuccessAutoClose.value = value;
  localStorage.setItem('uploadSuccessAutoClose', String(value));
};
</script>

<style scoped>
.dialog-footer-auto-close {
  margin-right: 20px;
}

.dialog-content-center{
  text-align: center;
}

.upload-tip {
  max-width: 520px;
  margin: 16px auto 0;
  padding: 14px 18px;
  text-align: left;
  background: var(--el-fill-color-blank);
  border: 1px solid var(--el-border-color-light);
  border-radius: 8px;
  box-shadow: 0 2px 12px rgb(0 0 0 / 4%);
}

.upload-tip__head {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
  color: var(--el-text-color-primary);
  font-size: 14px;
  font-weight: 600;
}

.upload-tip__hint {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 6px;
  color: var(--el-text-color-regular);
  font-size: 13px;
}

.upload-tip__desc {
  margin: 0 0 10px;
  color: var(--el-text-color-regular);
  font-size: 13px;
  line-height: 1.7;
}

.upload-tip__desc :deep(.info_red_weight) {
  color: var(--el-color-primary);
}

.upload-tip__list {
  margin: 0;
  padding: 8px 0 0;
  list-style: none;
  border-top: 1px dashed var(--el-border-color-lighter);
}

.upload-tip__list li {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 3px 0;
  font-size: 13px;
  line-height: 1.6;
}

.upload-tip__label {
  color: var(--el-text-color-secondary);
}

.upload-tip__value {
  color: var(--el-color-primary);
  font-weight: 600;
}

.upload-progress {
  margin: 12px 20px 4px;
  text-align: left;
}

.el-upload-icon {
  font-size: 70px;
}
</style>

