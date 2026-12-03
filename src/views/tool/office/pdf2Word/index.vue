<template>
  <el-container>
    <!--操作区-->
    <el-header>
      <div class="left-panel">
        <el-button id="btn-upload" class="table-handle-button" :type="buttonField.type" :plain="buttonField.plain"
                   :size="buttonField.size" icon="Upload" @click="uploadHandle">
          上传PDF
        </el-button>
        <el-button id="btn-batch-delete" class="table-handle-button" type="danger" icon="Delete"
                   :plain="buttonField.plain" :size="buttonField.size" @click="batchDeleteHandle"
                   :disabled="!fcTableRef?.isSelected">
          批量删除
        </el-button>
        <el-button id="btn-tip" class="table-handle-button" type="info" :plain="buttonField.plain"
                   :size="buttonField.size" icon="Reading" @click="tipVisible = true">
          操作说明
        </el-button>
      </div>
    </el-header>

    <!--数据区-->
    <el-main class="nopadding">
      <fc-filter-table ref="fcTableRef" :tableName="apiName" :requestApi="fetchTableData" :initParam="requestParam"
                       :columns="columns" v-bind="ftField">
        <!-- 转换状态 -->
        <template #transfer="scope">
          <el-tag :type="statusTagType(scope.row.transfer)">{{ statusText(scope.row.transfer) }}</el-tag>
          <div v-if="scope.row.transfer === 'failed' && scope.row.errorMessage" class="task-error">
            {{ scope.row.errorMessage }}
          </div>
        </template>
        <!-- 转换进度 -->
        <template #progress="scope">
          <el-progress v-bind="pgField" :percentage="scope.row.progress || 0"
                       :striped="(scope.row.progress || 0) < 100"
                       :striped-flow="(scope.row.progress || 0) < 100"
                       :status="scope.row.transfer === 'failed' ? 'exception' : undefined" />
        </template>
        <!-- 转换范围 -->
        <template #mode="scope">
          <el-tag :type="scope.row.mode ? 'primary' : 'info'">
            {{ scope.row.mode ? '全部页/范围' : '指定页码' }}
          </el-tag>
        </template>
        <template #fileSize="scope">
          {{ formatSize(scope.row.fileSize) }}
        </template>
        <!-- 表格操作 -->
        <template #options="scope">
          <el-button v-if="canStart(scope.row)" link type="primary" :icon="VideoPlay"
                     :loading="startingMd5 === scope.row.md5" @click="startConvertHandle(scope.row)">
            开始转换
          </el-button>
          <el-tooltip v-if="canStart(scope.row)" effect="dark" content="转换设置" placement="top">
            <el-icon class="table-handle-icon margin-left-30px" @click="configHandle(scope.row)">
              <Setting />
            </el-icon>
          </el-tooltip>
          <el-tooltip v-if="scope.row.transfer === 'succeeded'" effect="dark" content="下载转换结果（Word）" placement="top">
            <el-icon class="table-handle-icon download-result margin-left-30px" @click="downloadHandle(scope.row, 'docx')">
              <Download />
            </el-icon>
          </el-tooltip>
          <el-tooltip effect="dark" content="下载原始文件（PDF）" placement="top">
            <el-icon class="table-handle-icon download-source margin-left-30px" @click="downloadHandle(scope.row, 'source')">
              <Document />
            </el-icon>
          </el-tooltip>
          <el-tooltip effect="dark" content="删除" placement="top">
            <el-icon class="table-handle-icon margin-left-30px" @click="deleteHandle(scope.row)">
              <Delete />
            </el-icon>
          </el-tooltip>
        </template>
      </fc-filter-table>
    </el-main>

    <!--通用上传组件：不修改组件本身，仅用于上传PDF-->
    <fc-upload-file v-model:visible="uploadVisible" uploadDialogTitle="PDF文件上传" uploadType="3"
                    @reFetchTableData="handleUploadDone" />

    <!--按文件配置转换参数-->
    <PdfConfig v-model:visible="configVisible" :tasks="configuringTasks" :options="taskOptions"
               @saved="saveConfig" />

    <!--操作说明-->
    <PdfTip v-model:visible="tipVisible" />

    <!--批量删除-->
    <fc-batch-delete v-model:visible="batchDeleteVisible" :api="apiName" :md5List="tableSelectList"
                     @reFetchTableData="reFetchTableData" />
  </el-container>
</template>

<script setup lang='ts'>
import { onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import {
  ToolOfficeP2WListApi,
  ToolOfficeP2WStartApi,
  ToolOfficeP2WTaskApi,
  ToolOfficeP2WDeleteApi,
  ToolOfficeP2WDownloadApi
} from '@/api/modules/toolOffice';
import { FcFilterTableInstance } from "@/components/fcFilterTable/model";
import type { Pdf2WordModelList, Pdf2WordTaskModel, Pdf2WordTaskOption } from "@/models/toolModel";
import { ElMessage, ElMessageBox, ElNotification } from 'element-plus';
import { fcTableField, buttonField, progressField } from "@/utils/attrs/field";
import { TableFieldColumnApi } from "@/api/modules/common";
import FcUploadFile from "@/components/fcUploadFile/index.vue";
import PdfConfig from "./components/config.vue";
import PdfTip from "./components/tip.vue";
import { Delete, Document, Download, Setting, VideoPlay } from '@element-plus/icons-vue';

const fcTableConfig = reactive({ rowKey: "md5" });
const ftField = { ...fcTableField, ...fcTableConfig };
const fcTableRef = ref<FcFilterTableInstance>();
const apiName = "ToolOfficeP2W";

const pgField = { ...progressField, ...{
  strokeWidth: 15,
  striped: true,
  stripedFlow: true,
} };

// 报表字段
const columns = ref<any[]>([]);

onMounted(() => {
  fetchTableFieldColumn();
});

const fetchTableFieldColumn = async () => {
  const response = await TableFieldColumnApi({ xtbb: apiName });
  if (response.code === 100 && response.data) {
    columns.value = response.data as any[];
  } else {
    ElNotification({
      title: '提示',
      message: '报表未配置表头，请联系平台管理员！',
      type: 'warning'
    });
  }
};

const batchDeleteVisible = ref(false);
const uploadVisible = ref(false);
const configVisible = ref(false);
const tipVisible = ref(false);
const startingMd5 = ref('');
const requestParam = reactive({});
let tableSelectList = reactive([] as string[]);

const configuringTasks = ref<Pdf2WordModelList[]>([]);
const taskOptions = reactive<Record<string, Pdf2WordTaskOption>>({});
const pollTimers = new Map<string, ReturnType<typeof setInterval>>();
const taskStatusCache = new Map<string, string>();
const notifiedMd5s = new Set<string>();
const taskNames = new Map<string, string>();

// 转换完成/失败统一提示，同一任务只提示一次
function notifyTaskFinished(md5: string, transfer: string, errorMessage?: string) {
  if (notifiedMd5s.has(md5)) return;
  notifiedMd5s.add(md5);
  taskStatusCache.set(md5, transfer);
  stopPolling(md5);
  const name = taskNames.get(md5) || 'PDF文件';
  if (transfer === 'succeeded') {
    ElNotification({
      title: '转换完成',
      message: `${name} 已转换为 Word，可下载结果`,
      type: 'success',
      duration: 8000
    });
  } else {
    ElNotification({
      title: '转换失败',
      message: errorMessage || `${name} 转换失败，请稍后重试`,
      type: 'error',
      duration: 8000
    });
  }
}

const fetchTableData = async (params: any) => {
  const newParams = JSON.parse(JSON.stringify(params));
  const response = await ToolOfficeP2WListApi(newParams);
  const rows = ((response as any)?.data?.list || []) as Pdf2WordModelList[];
  let needRefresh = false;
  rows.forEach(row => {
    const previous = taskStatusCache.get(row.md5);
    if (row.name) taskNames.set(row.md5, row.name);
    if (!['succeeded', 'failed'].includes(row.transfer)) notifiedMd5s.delete(row.md5);
    if (previous && previous !== row.transfer && ['succeeded', 'failed'].includes(row.transfer)) {
      notifyTaskFinished(row.md5, row.transfer, row.errorMessage);
      needRefresh = true;
    }
    taskStatusCache.set(row.md5, row.transfer);
  });
  if (needRefresh) {
    setTimeout(() => reFetchTableData(true), 0);
  }
  return response;
};

const reFetchTableData = (isReload: boolean = false) => {
  if (isReload) {
    fcTableRef.value?.clearSelection();
    fcTableRef.value?.getTableList();
  }
};

const formatSize = (size?: number) => {
  if (!size) return '-';
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
};

const statusTagType = (status: string) => {
  if (status === 'succeeded') return 'success';
  if (status === 'failed') return 'danger';
  if (status === 'processing') return 'warning';
  return 'info';
};

const statusText = (status: string) => {
  const map: Record<string, string> = {
    configuring: '待配置',
    pending: '待转换',
    processing: '转换中',
    succeeded: '已转换',
    failed: '转换失败'
  };
  return map[status] || status || '待转换';
};

const taskOption = (row: Pdf2WordModelList): Pdf2WordTaskOption => {
  if (row.name) taskNames.set(row.md5, row.name);
  if (!taskOptions[row.md5]) {
    const pageCount = Number(row.pageCount) || 0;
    taskOptions[row.md5] = {
      password: '',
      mode: row.mode !== false,
      start: row.start || (pageCount ? 1 : null),
      end: row.end || (pageCount || null),
      pages: row.pages || ''
    };
  }
  return taskOptions[row.md5];
};

const canStart = (row: Pdf2WordModelList) => !['processing', 'succeeded'].includes(row.transfer);

const configHandle = (row: Pdf2WordModelList) => {
  configuringTasks.value = [row];
  taskOption(row);
  configVisible.value = true;
};

const saveConfig = (options: Record<string, Pdf2WordTaskOption>) => {
  Object.keys(options).forEach(md5 => {
    taskOptions[md5] = { ...options[md5] };
  });
  configuringTasks.value = [];
  reFetchTableData(true);
};

const handleUploadDone = () => {
  reFetchTableData(true);
};

watch(uploadVisible, visible => {
  if (!visible) handleUploadDone();
});

const startConvertHandle = async (row: Pdf2WordModelList) => {
  if (!canStart(row)) return;
  const option = taskOption(row);
  if (option.mode && option.start !== null && option.end !== null && option.start > option.end) {
    ElMessage.warning(`${row.name} 的结束页不能小于起始页`);
    return;
  }
  if (!option.mode && !option.pages) {
    ElMessage.warning(`请先为 ${row.name} 配置指定页码，例如 1,3-5`);
    return;
  }

  startingMd5.value = row.md5;
  try {
    const response = await ToolOfficeP2WStartApi({
      md5: row.md5,
      password: option.password || undefined,
      mode: option.mode,
      start: option.mode ? (option.start ?? undefined) : undefined,
      end: option.mode ? (option.end ?? undefined) : undefined,
      pages: option.mode ? undefined : option.pages
    });
    if (response.code !== 100) {
      ElMessage.error(response.message || '转换任务提交失败，请稍后重试');
      return;
    }
    startPolling(response.data?.md5 || row.md5);
    reFetchTableData(true);
    ElNotification({ title: '提示', message: '转换任务已提交', type: 'success' });
  } catch {
    ElMessage.error('转换任务提交失败，请稍后重试');
  } finally {
    startingMd5.value = '';
  }
};

const stopPolling = (md5?: string) => {
  if (md5) {
    const timer = pollTimers.get(md5);
    if (timer) clearInterval(timer);
    pollTimers.delete(md5);
    return;
  }
  pollTimers.forEach(timer => clearInterval(timer));
  pollTimers.clear();
};

const startPolling = (md5: string) => {
  stopPolling(md5);
  pollTimers.set(md5, setInterval(async () => {
    try {
      const response = await ToolOfficeP2WTaskApi({ md5 });
      const task = response.data as Pdf2WordTaskModel;
      if (!task) return;
      if (['succeeded', 'failed'].includes(task.transfer)) {
        notifyTaskFinished(md5, task.transfer, task.errorMessage);
        reFetchTableData(true);
      }
    } catch {
      stopPolling(md5);
    }
  }, 1500));
};

const uploadHandle = () => {
  uploadVisible.value = true;
};

const downloadHandle = async (row: Pdf2WordModelList, kind: 'docx' | 'source') => {
  try {
    const blob = await ToolOfficeP2WDownloadApi(row.md5, kind) as unknown as Blob;
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const suffix = kind === 'docx' ? '.docx' : '.pdf';
    anchor.href = url;
    anchor.download = `${row.name.replace(/\.pdf$/i, '')}${suffix}`;
    anchor.click();
    URL.revokeObjectURL(url);
  } catch {
    ElMessage.error('文件下载失败，请稍后重试');
  }
};

const deleteHandle = (row: Pdf2WordModelList) => {
  ElMessageBox.confirm("此操作将永久删除该行数据, 是否继续?", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(() => {
    ToolOfficeP2WDeleteApi({ md5: row.md5 }).then(() => {
      ElNotification.success({ title: "提示", message: "删除成功" });
      reFetchTableData(true);
    }).catch(() => {});
  }).catch(() => {
    ElMessage.info("已取消删除操作");
  });
};

const batchDeleteHandle = () => {
  if (!fcTableRef.value?.isSelected) {
    ElMessage.warning("请选择需要删除的数据");
    return;
  }
  tableSelectList = fcTableRef.value?.selectedListKeys;
  batchDeleteVisible.value = true;
};

onUnmounted(() => stopPolling());
</script>

<style scoped>
.download-result {
  color: var(--el-color-primary);
}

.download-source {
  color: var(--el-color-info);
}

.task-error {
  color: var(--el-color-danger);
  font-size: 12px;
  max-width: 130px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
