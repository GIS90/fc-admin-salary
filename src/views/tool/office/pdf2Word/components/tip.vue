<template>
  <el-dialog
      :model-value="props.visible"
      v-bind="dgField"
      :destroy-on-close="true"
      @close="closeHandle"
  >
    <!--header-->
    <template #header>
      <div class="my-dialog-header">
        <div class="my-dialog-header-title">{{ dgField.title }}</div>
        <div class="my-dialog-header-icon">
          <el-tooltip effect="dark" content="关闭" placement="top">
            <el-icon @click="closeHandle">
              <Close />
            </el-icon>
          </el-tooltip>
        </div>
      </div>
    </template>

    <!--body-->
    <div class="my-dialog-body tip-body">
      <el-alert type="info" :closable="false" show-icon title="PDF转Word操作流程"
                description="按照以下流程完成PDF上传、参数配置与转换，转换成功后即可下载Word文档" />

      <div class="tip-list">
        <div v-for="(item, index) in steps" :key="index" class="tip-item">
          <div class="tip-index">{{ index + 1 }}</div>
          <div class="tip-content">
            <div class="tip-title">{{ item.title }}</div>
            <div class="tip-desc">{{ item.desc }}</div>
          </div>
        </div>
      </div>

      <el-alert type="warning" :closable="false" show-icon title="注意事项">
        <div class="tip-warning">
          <p v-for="(item, index) in warnings" :key="index">{{ item }}</p>
        </div>
      </el-alert>
    </div>

    <!--footer-->
    <template #footer>
      <div class="my-dialog-footer">
        <el-button type="primary" @click="closeHandle">知道了</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { reactive } from "vue";
import { Close } from "@element-plus/icons-vue";
import { dialogField } from "@/utils/attrs/field";
import { ToolPdf2WordTip } from "@/utils/attrs/tip";

const props = defineProps({
  visible: {
    type: Boolean,
    required: true,
    default: false
  }
});
const emit = defineEmits(["update:visible"]);

// Dialog属性
const dgConfigField = reactive({
  title: "操作说明",
  width: "65%",
  top: "5vh"
});
const dgField = { ...dialogField, ...dgConfigField };

const steps = ToolPdf2WordTip.steps;
const warnings = ToolPdf2WordTip.warnings;

// 关闭
const closeHandle = () => {
  emit("update:visible", false);
};
</script>

<style scoped lang="scss">
.tip-body {
  max-height: 62vh;
  overflow-y: auto;
  padding: 18px 22px 12px;

  :deep(.el-alert--info) {
    border-radius: 8px;
    border-left: none;
    background: linear-gradient(135deg, #ecf5ff 0%, #f4faff 100%);
  }

  .tip-list {
    margin: 22px 0 14px 0;
  }

  .tip-item {
    position: relative;
    display: flex;
    align-items: flex-start;
    padding: 10px 14px 10px 10px;
    margin-bottom: 2px;
    border-radius: 10px;
    transition: background-color 0.25s ease;

    &:hover {
      background-color: var(--el-fill-color-light);
    }

    &:not(:last-child)::before {
      content: "";
      position: absolute;
      left: 23px;
      top: 42px;
      bottom: -4px;
      width: 2px;
      background: linear-gradient(
          to bottom,
          var(--el-color-primary-light-5) 0%,
          var(--el-border-color-lighter) 100%
      );
    }
  }

  .tip-index {
    flex: 0 0 30px;
    width: 30px;
    height: 30px;
    line-height: 30px;
    text-align: center;
    border-radius: 50%;
    background: linear-gradient(
        135deg,
        var(--el-color-primary) 0%,
        var(--el-color-primary-light-3) 100%
    );
    color: #fff;
    font-size: 13px;
    font-weight: 700;
    box-shadow: 0 2px 6px rgba(64, 158, 255, 0.35);
    transition: transform 0.25s ease, box-shadow 0.25s ease;

    .tip-item:hover & {
      transform: scale(1.08);
      box-shadow: 0 3px 10px rgba(64, 158, 255, 0.5);
    }
  }

  .tip-content {
    flex: 1;
    padding-left: 16px;
    padding-top: 4px;
  }

  .tip-title {
    font-size: 15px;
    font-weight: 600;
    color: var(--el-text-color-primary);
    letter-spacing: 0.3px;
  }

  .tip-desc {
    margin-top: 5px;
    font-size: 15px;
    line-height: 1.85;
    color: var(--el-text-color-secondary);
  }

  :deep(.el-alert--warning) {
    border-radius: 8px;
    border-left: none;
    background: linear-gradient(135deg, #fdf6ec 0%, #fef9f0 100%);
    margin-top: 4px;
  }

  .tip-warning {
    margin-top: 4px;
    font-size: 14px;
    line-height: 1.9;

    p {
      margin: 0;
      padding: 1px 0;
    }
  }
}
</style>
