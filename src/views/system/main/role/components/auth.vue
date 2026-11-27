<template>
  <el-drawer 
    :model-value="props.visible"
    v-bind="dwField"
    @open="openDrawer"
    @close="closeDrawer">
    <el-container>
      <!--main-->
      <el-main class="nopadding" v-loading="btnLoading">
        <el-tabs v-model="tabActiveName">
          <el-tab-pane class="pane" :label="tabList.t1.label" :name="tabList.t1.id">
            <div class="tree-box">
              <el-scrollbar>
                <el-tree
                    ref="treeRef"
                    :data="treeData"
                    :node-key="teField.nodeKey"
                    :empty-text="teField.emptyText"
                    :props="defaultTreeProps"
                    :render-after-expand="teField.renderAfterExpand"
                    :highlight-current="teField.highlightCurrent"
                    :default-expand-all="teField.defaultExpandAll"
                    :expand-on-click-node="teField.expandOnClickNode"
                    :check-on-click-node="teField.checkOnClickNode"
                    :auto-expand-parent="teField.autoExpandParent"
                    :show-checkbox="teField.showCheckbox"
                    :check-strictly="teField.checkStrictly"
                    :indent="teField.indent"
                    :draggable="teField.draggable"
                    :default-expanded-keys="treeExpandedKeys"
                    :default-checked-keys="treeCheckedKeys"
                    :disabled="btnDisabled"
                >
                  <template #default="{ node, data }">
                    <div class="custom-tree-node">
                      <span>{{ node.label }}</span>
                      <span>{{ data.id }}</span>
                    </div>
                  </template>
                </el-tree>
              </el-scrollbar>
            </div>
          </el-tab-pane>
          <el-tab-pane :label="tabList.t2.label" :name="tabList.t2.id">
            <div class="auth-desc">
              <div class="auth-desc-card">
                <div class="auth-desc-card-title">
                  <el-icon class="auth-desc-icon"><InfoFilled /></el-icon>
                  <span>配置说明</span>
                </div>
                <ol class="auth-desc-list">
                  <li>平台用户需要配置角色权限，并且角色权限拥有菜单功能，用户方可正常登录使用。</li>
                  <li>建议依据菜单功能进行角色权限配置，用户可配置多个角色。</li>
                  <li>管理员角色可以看到平台全部数据，请勿乱配置管理角色。</li>
                  <li>以下流程是配置用户权限流程，请严格按照流程进行操作。</li>
                </ol>
              </div>
              <div class="auth-flow">
                <div class="auth-flow-title">配置流程</div>
                <el-steps :active="3" align-center finish-status="success" class="full-width">
                  <el-step title="Step 1" description="新增用户" />
                  <el-step title="Step 2" description="新增编辑角色" />
                  <el-step title="Step 3" description="角色配置权限" />
                  <el-step title="Step 4" description="用户配置角色" />
                </el-steps>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </el-main>
      <!--footer-->
      <el-footer style="text-align: center;">
        <el-button :disabled="btnDisabled" @click="closeDrawer">取 消</el-button>
        <el-button :disabled="btnDisabled" :loading="btnLoading" type="primary" @click="confirm">确 定</el-button>
      </el-footer>
    </el-container>
  </el-drawer>
</template>

<script setup lang='ts'>
import { ref, reactive, defineProps, defineEmits } from 'vue';
import { SysMainRoleAuthApi, SysMainRoleAuthUpdateApi } from '@/api/modules/systemMain';
import { RoleAuthTreeModel } from "@/models/systemModel";
import { drawerField, treeField } from "@/utils/attrs/field";
import { ElNotification, ElTree } from "element-plus";

// Drawer属性
const dwConfigField = reactive({
  title: '权限管理',
  size: '40%'
});
const dwField = {...drawerField, ...dwConfigField};
// Tree属性
const treeConfigField = reactive({
  nodeKey: 'id',
  indent: 22
});
const teField = {...treeField, ...treeConfigField};
// 默认的树节点属性
const defaultTreeProps = {
  label: 'label',
  children: 'children',
  disabled: 'disabled'
};
const btnDisabled = ref(false); // 禁用
const btnLoading = ref(false); // 加载中
const emit = defineEmits(['update:visible']);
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
  }
});

const treeRef = ref<InstanceType<typeof ElTree>>(); // Tree组件
let treeData = ref<RoleAuthTreeModel[]>([]); // Tree数据
let treeCheckedKeys = ref<number[]>([]); // 选中
let treeExpandedKeys = ref<number[]>([]); // 展开

// tab配置
const tabActiveName = ref('t1')
const tabList = ref({
  t1: {id: "t1", label: "菜单列表"},
  t2: {id: "t2", label: "权限说明"}
});


// 打开
function openDrawer() {
  // 请求数据
  fetchApiData(props.md5);
};

// 关闭
function closeDrawer() {
  emit('update:visible', false);
};

// 请求数据API
const fetchApiData = async (md5: string) => {
  const response = await SysMainRoleAuthApi({ md5 });
  if (response.data) {
    const res = response.data as { menu: RoleAuthTreeModel[], checked: number[], expanded: number[] }; // declare
    treeData.value = res.menu;
    treeCheckedKeys.value = res.checked;
    treeExpandedKeys.value = res.expanded;
  }
};

// 提交
const confirm = async () => {
  const checkedKeys = treeRef.value?.getCheckedKeys() ?? []; // 全选
  // const halfCheckedKeys = treeRef.value?.getHalfCheckedKeys(); // 半选
  //const keys = [...new Set([...checkedKeys, ...halfCheckedKeys])];
  if (!checkedKeys.length) {
    ElNotification({
      title: '提示',
      message: '请选择角色菜单权限',
      type: 'warning'
    });
    return;
  }

  btnDisabled.value = true;
  btnLoading.value = true;

  SysMainRoleAuthUpdateApi({md5: props.md5, id: checkedKeys ?? []}).then(() => {
    ElNotification({
      title: '提示',
      message: '权限配置成功',
      type: 'success'
    });
    closeDrawer();
  }).finally(() => {
    btnDisabled.value = false;
    btnLoading.value = false;
  });
};

</script>

<style scoped>
.tree-box {
  height: calc(100vh - 160px);
  border: solid 1px #eee;
  border-radius: 5px;
  box-sizing: border-box;
  padding: 15px;
  overflow-x: hidden;
  background-color: var(--el-bg-color);
  box-shadow: 0 0 12px rgb(0 0 0 / 5%);
}

.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
}

.auth-desc {
  padding: 6px 4px;
}

.auth-desc-card,
.auth-flow {
  padding: 18px 20px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  background: var(--el-bg-color);
}

.auth-desc-card-title {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.5;
  color: var(--el-text-color-primary);
}

.auth-desc-icon {
  font-size: 18px;
  color: var(--el-color-primary);
}

.auth-desc-list {
  margin: 0;
  padding-left: 20px;
  font-size: 15px;
  line-height: 1.9;
  color: var(--el-text-color-regular);
}

.auth-desc-list li::marker {
  color: var(--el-color-primary);
  font-weight: 600;
}

.auth-flow {
  margin-top: 20px;
}

.auth-flow-title {
  margin-bottom: 20px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.5;
  color: var(--el-text-color-primary);
  text-align: center;
}
</style>
