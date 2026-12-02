<template>
  <el-container>
    <!--操作区-->
    <el-header>
      <div class="left-panel">
        <el-button id="btn-add" class="table-handle-button" :type="buttonField.type" :plain="buttonField.plain" :size="buttonField.size" icon="Plus" @click="addHandle">
          新增
        </el-button>
        <el-button id="btn-batch-delete" type="danger" icon="Delete" :plain="buttonField.plain" :size="buttonField.size" @click="batchDeleteHandle" :disabled="!fcTableRef?.isSelected">
          批量删除
        </el-button>
      </div>
      <div class="right-panel">
        <el-button
          text
          :icon="queryExpanded ? 'ArrowUp' : 'ArrowDown'"
          @click="queryExpanded = !queryExpanded"
        >
          {{ queryExpanded ? '收起查询' : '展开查询' }}
        </el-button>
      </div>
    </el-header>

    <!--数据区-->
    <el-main class="nopadding xtcs-main">
      <!--查询条件-->
      <div class="xtcs-filter">
        <div class="filter-row">
          <div class="filter-main">
            <span class="filter-label">参数分类</span>
            <el-radio-group v-model="requestParam.class" class="category-group" @change="filterChange">
              <el-radio-button value="">全部</el-radio-button>
              <el-radio-button
                v-for="item in classOptions"
                :key="item.value"
                :value="item.value"
                :disabled="item.disabled"
              >
                {{ item.label }}
              </el-radio-button>
            </el-radio-group>
          </div>
        </div>
        <div v-show="queryExpanded" class="query-body">
          <div class="filter-row">
            <div class="filter-main">
              <span class="filter-label">排序方式</span>
              <el-radio-group v-model="requestParam.sort" @change="filterChange">
                <el-radio-button value="">默认</el-radio-button>
                <el-radio-button value="createTime">创建时间</el-radio-button>
                <el-radio-button value="updateTime">更新时间</el-radio-button>
              </el-radio-group>
            </div>
          </div>
          <div class="search-row">
            <span class="filter-label">关键字</span>
            <el-row :gutter="20" class="search-form">
              <el-col :span="12">
                <el-input
                  v-model="searchInput"
                  placeholder="支持模糊查询，输入后点击查询"
                  clearable
                  @keyup.enter="searchHandle"
                  @clear="searchHandle"
                />
              </el-col>
              <el-col :span="12">
                <div class="search-buttons">
                  <el-button type="primary" icon="Search" @click="searchHandle">查询</el-button>
                  <el-button icon="Refresh" @click="resetSearch">重置</el-button>
                </div>
              </el-col>
            </el-row>
          </div>
        </div>
      </div>

      <div class="xtcs-table-box">
      <fc-filter-table ref="fcTableRef" :tableName="apiName" :requestApi="fetchTableData" :initParam="requestParam" :columns="columns"
                       v-bind="ftField">
        <!-- 参数类型 -->
        <template #type__text="scope">
          <el-tag v-if="scope.row.type__text" :type="scope.row.type__text === '文件' ? 'warning' : 'info'" effect="light">
            {{ scope.row.type__text }}
          </el-tag>
          <span v-else>-</span>
        </template>
        <!-- 表格操作 -->
        <template #options="scope">
          <el-tooltip effect="dark" content="查看" placement="top">
            <el-icon class="table-handle-icon" @click="viewHandle(scope.row)">
              <View />
            </el-icon>
          </el-tooltip>
          <el-tooltip effect="dark" content="编辑" placement="top">
            <el-icon class="table-handle-icon margin-left-30px" @click="editHandle(scope.row)">
              <EditPen />
            </el-icon>
          </el-tooltip>
          <el-popconfirm v-bind="pcField"
                         @confirm="deleteHandle(scope.row.md5)">
            <template #reference>
              <el-icon class="table-handle-icon margin-left-30px">
                <Delete />
              </el-icon>
            </template>
          </el-popconfirm>
        </template>
        <!-- 状态管理 -->
        <template #lock="scope">
          <el-switch v-model="scope.row.lock"
                     active-text="禁用"
                     inactive-text="启用"
                     style="--el-switch-on-color: #ff4949; --el-switch-off-color: #13ce66;"
                     @change="statusHandle(scope.row.md5, $event)" />
        </template>
      </fc-filter-table>
      </div>
    </el-main>

    <!--新增-->
    <Add v-model:visible="addVisible" @reFetchTableData="reFetchTableData" />

    <!--编辑-->
    <Edit v-model:visible="editVisible" :md5="tableRowMd5" @reFetchTableData="reFetchTableData" />

    <!--编辑-->
    <ViewD v-model:visible="viewVisible" :md5="tableRowMd5" @reFetchTableData="reFetchTableData" />

    <!--批量删除-->
    <fc-batch-delete v-model:visible="batchDeleteVisible" :api="apiName" :md5List="tableSelectList" @reFetchTableData="reFetchTableData"/>
  </el-container>
</template>

<script setup lang='ts'>
import { ref, reactive, onMounted } from 'vue';
import {SysConfigXtcsListApi, SysConfigXtcsDeleteApi, SysConfigXtcsStatusApi} from '@/api/modules/systemConfig';
import { ColumnProps, FcFilterTableInstance } from "@/components/fcFilterTable/model";
import { XtcsModelList } from "@/models/systemModel";
import { ElMessage, ElNotification } from 'element-plus';
import { fcTableField, PopConfirmField, buttonField } from "@/utils/attrs/field";
import { TableFieldColumnApi, DictEnumOptionApi } from "@/api/modules/common";
import { OptionEnumModel } from "@/models/X";
import Add from "./components/add.vue";
import Edit from "./components/edit.vue";
import ViewD from "./components/view.vue";

// fc-table属性
const fcTableConfig = reactive({
  rowKey: "md5"
});
const ftField = {...fcTableField, ...fcTableConfig};
const pcField = {...PopConfirmField, ...{}};

// fc-Table 实例
const fcTableRef = ref<FcFilterTableInstance>();

// 表格配置项（后端报表配置下发）
const columns = ref<ColumnProps<XtcsModelList>[]>([]);

onMounted(() => {
  fetchTableFieldColumn(); // 表头数据
  fetchClassOptions(); // 参数分类
});

const classOptions = ref<OptionEnumModel[]>([]); // 参数分类选项（字典 xtcs-class）
const fetchClassOptions = async () => {
  const response = await DictEnumOptionApi({ name: 'xtcs-class' });
  if (response.data) {
    classOptions.value = (response.data || []) as OptionEnumModel[];
  }
};

// 关键字输入与查询面板展开状态（与头像管理一致）
const searchInput = ref("");
const queryExpanded = ref(false);

// 查询条件生效后回到第一页重新查询
const filterChange = () => {
  if (fcTableRef.value) {
    fcTableRef.value.pageable.page = 1;
    fcTableRef.value.getTableList();
  }
};

// 查询（关键字确认后生效）
const searchHandle = () => {
  requestParam.content = searchInput.value.trim();
  filterChange();
};

// 重置
const resetSearch = () => {
  searchInput.value = '';
  requestParam.content = '';
  requestParam.class = '';
  requestParam.sort = '';
  filterChange();
};

const fetchTableFieldColumn = async () => {
  const response = await TableFieldColumnApi({xtbb: apiName});
  if (response.code === 100 && response.data) {
    columns.value = response.data as any;
  } else {
    ElNotification({
      title: '提示',
      message: '报表未配置表头，请联系平台管理员！',
      type: 'warning'
    });
  }
};

// Dialog状态管理
const addVisible= ref(false);
const viewVisible = ref(false);
const editVisible = ref(false);
const batchDeleteVisible = ref(false);

const tableRowMd5 = ref(""); // 默认当前选择的数据MD5
const apiName = "SystemConfigXtcs"; // 组件标识名称
let tableSelectList = reactive([] as string[]); // 当前选择数据Keys列表
const requestParam = reactive({ "content": "", "class": "", "sort": "" });  // 查询条件：关键字/参数分类/排序

// 表格数据
const fetchTableData = async (params: any) => {
  let newParams = JSON.parse(JSON.stringify(params));
  return await SysConfigXtcsListApi(newParams);
};

// 重新获取表格数据 + 清空选择数据
const reFetchTableData = (isReload: boolean = false) => {
  if (isReload) {
    fcTableRef.value?.clearSelection(); // 清除表格选择数据
    fcTableRef.value?.getTableList(); // 重新获取表格数据
  }
};

// 新增
const addHandle = () => {
  addVisible.value = true;
};

// 查看
const viewHandle = (row: XtcsModelList) => {
  tableRowMd5.value = row.md5;
  viewVisible.value = true;
};

// 编辑
const editHandle = (row: XtcsModelList) => {
  if (row?.lock === true) {
    ElNotification({
      title: '提示',
      message: '数据已锁定，请解锁后再进行编辑',
      type: 'warning'
    });
    return
  }
  tableRowMd5.value = row.md5;
  editVisible.value = true;
};

// 单条删除
const deleteHandle = (md5: string) => {
  SysConfigXtcsDeleteApi({ md5 }).then(() => {
    ElNotification({
      title: '提示',
      message: '删除成功',
      type: 'success'
    });
    reFetchTableData(true);
  })
};

// 批量删除
const batchDeleteHandle = () => {
  // 无选择数据
  if (!fcTableRef.value?.isSelected) {
    ElMessage.warning("请选择需要删除的数据");
    return;
  }

  tableSelectList = fcTableRef.value?.selectedListKeys;
  batchDeleteVisible.value = true;

};

// 状态管理
const statusHandle = (md5: string, value: boolean) => {
  SysConfigXtcsStatusApi({md5, value}).then(() => {
    const message = value ? '<strong>状态修改成功</strong><br /><div style="color: red;">禁用状态的系统参数可能会影响平台功能，请谨慎禁用</div>' : '<strong>状态修改成功</strong>';
    ElNotification({
      title: '提示',
      dangerouslyUseHTMLString: true,
      message,
      type: 'success'
    });
  })
};
</script>

<style scoped>
.xtcs-main {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.xtcs-filter {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 12px;
  margin: 16px 20px 16px 20px;
  padding: 14px 16px;
  background: var(--el-fill-color-lighter);
  border: 1px solid var(--el-border-color-extra-light);
  border-radius: 8px;
}

.filter-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 16px;
}

.filter-main {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.category-group {
  display: flex;
  flex-wrap: wrap;
  row-gap: 8px;
}

.xtcs-filter :deep(.el-radio-group) {
  display: flex;
  flex-wrap: wrap;
  row-gap: 8px;
}

.xtcs-filter :deep(.el-radio-button__inner) {
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 500;
  border-left: 1px solid var(--el-border-color-lighter);
  transition: color 0.2s, background-color 0.2s, border-color 0.2s, box-shadow 0.2s;
}

.xtcs-filter :deep(.el-radio-button:not(:first-child)) {
  margin-left: -1px;
}

.xtcs-filter :deep(.el-radio-button__inner:hover) {
  color: var(--el-color-primary);
  background-color: var(--el-color-primary-light-9);
}

.xtcs-filter :deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
  font-weight: 600;
  box-shadow: -1px 0 0 0 var(--el-color-primary);
}

.query-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 12px;
  border-top: 1px dashed var(--el-border-color);
}

.search-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.search-form {
  flex: 1;
}

.search-buttons {
  display: flex;
  align-items: center;
  gap: 10px;
}

.filter-label {
  flex-shrink: 0;
  width: 60px;
  font-size: 13px;
  color: var(--el-text-color-regular);
}

.xtcs-table-box {
  flex: 1;
  min-height: 0;
}
</style>
