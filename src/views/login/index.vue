<template>
    <div class="login_bg">
        <div class="login_adv" style="background-image: url(img/login-banner.jpg);">
            <div class="login_adv__title">
                <div class="login_adv__title__title">{{ appTitle }}{{ appVersion }}</div>
                <div class="login_adv__title__feature">{{ appFeature }}</div>
                <div class="login_adv__title__summary">{{ appSummary }}</div>
                <!--
                <h4>{{ $t('login.slogan') }}</h4>
                <p>{{ $t('login.describe') }}</p>
                -->
            </div>
            <div class="login_adv__mask"></div>
            <div class="login_adv__bottom">
                {{ currentYear }} © Powered by
                <a href="https://pygo.space/" target="_blank" style="color: white;font-weight: 700">
                    Pygo
                </a>
            </div>
        </div>
        <div class="login_main">
            <div class="login_config">
                <el-button :icon="sysGlobalStore.sysDark ? 'Sunny' : 'Moon'" circle type="info"
                    @click="sysGlobalStore.sysDark = !sysGlobalStore.sysDark"></el-button>
                <el-dropdown trigger="click" placement="bottom-end" @command="configLang">
                    <el-button circle>
                        <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
                            aria-hidden="true" role="img" width="1em" height="1em" preserveAspectRatio="xMidYMid meet"
                            viewBox="0 0 512 512">
                            <path
                                d="M478.33 433.6l-90-218a22 22 0 0 0-40.67 0l-90 218a22 22 0 1 0 40.67 16.79L316.66 406h102.67l18.33 44.39A22 22 0 0 0 458 464a22 22 0 0 0 20.32-30.4zM334.83 362L368 281.65L401.17 362z"
                                fill="currentColor"></path>
                            <path
                                d="M267.84 342.92a22 22 0 0 0-4.89-30.7c-.2-.15-15-11.13-36.49-34.73c39.65-53.68 62.11-114.75 71.27-143.49H330a22 22 0 0 0 0-44H214V70a22 22 0 0 0-44 0v20H54a22 22 0 0 0 0 44h197.25c-9.52 26.95-27.05 69.5-53.79 108.36c-31.41-41.68-43.08-68.65-43.17-68.87a22 22 0 0 0-40.58 17c.58 1.38 14.55 34.23 52.86 83.93c.92 1.19 1.83 2.35 2.74 3.51c-39.24 44.35-77.74 71.86-93.85 80.74a22 22 0 1 0 21.07 38.63c2.16-1.18 48.6-26.89 101.63-85.59c22.52 24.08 38 35.44 38.93 36.1a22 22 0 0 0 30.75-4.9z"
                                fill="currentColor"></path>
                        </svg>
                    </el-button>
                    <template #dropdown>
                        <el-dropdown-menu>
                            <el-dropdown-item v-for="item in lang" :key="item.value" :command="item"
                                :class="{ 'selected': sysGlobalStore.sysLang == item.value }">{{ item.name }}
                            </el-dropdown-item>
                        </el-dropdown-menu>
                    </template>
                </el-dropdown>
            </div>
            <div class="login-form">
                <div class="login-header">
                    <div class="logo">
                         <img :alt="appTitle" src="/img/sun-lit.gif">
                        <label>{{ appTitle }}</label>
                    </div>
                </div>
                <el-tabs>
                    <el-tab-pane :label="$t('login.accountLogin')" lazy>
                        <passwordForm />
                    </el-tab-pane>
                    <el-tab-pane :label="$t('login.mobileLogin')" lazy>
                        <phoneForm />
                    </el-tab-pane>
                </el-tabs>
                <div v-if="isOtherLogin">
                    <el-divider>{{ $t('login.signInOther') }}</el-divider>
                    <div class="login-oauth">
                        <el-button type="success" icon="fc-icon-wechat" circle @click="wechatLogin"></el-button>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <el-dialog v-model="showWechatLogin" :title="$t('login.wechatLoginTitle')" :width="400" destroy-on-close>
        <div class="qrCodeLogin">
            <fc-qr-code class="qrCode" :content="WechatLoginCode" :size="200"></fc-qr-code>
            <p class="msg">{{ $t('login.wechatLoginMsg', 1) }}<br />{{ $t('login.wechatLoginMsg', 2) }}</p>
            <div class="qrCodeLogin-result" v-if="isWechatLoginResult">
                <el-result icon="success" :title="$t('login.wechatLoginResult', 1)"
                    :sub-title="$t('login.wechatLoginResult', 2)"></el-result>
            </div>
        </div>
    </el-dialog>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import passwordForm from './components/passwordForm.vue';
import phoneForm from './components/phoneForm.vue';
import { useI18n } from "vue-i18n";
import { useSysGlobalStore } from "@/store/system/global";
import { useSysViewTagsStore } from "@/store/system/viewTags";
import { useSysKeepAliveStore } from "@/store/system/keepAlive";
import { useAuthStore } from "@/store/modules/auth";
import { useMenuStore } from "@/store/modules/menu";
import { SystemInfoModel } from "@/models/X";
import { SystemInfoApi } from "@/api/modules/common";
import { getCache, setCache } from '@/utils/cache';

const LOADING_IMAGE_CACHE_KEY = import.meta.env.VITE_LOADING_CACHE_KEY || 'system_loading_image';

const { locale } = useI18n()
const sysGlobalStore = useSysGlobalStore()
const sysViewTagsStore = useSysViewTagsStore()
const sysKeepAliveStore = useSysKeepAliveStore()
const authStore = useAuthStore()
const menuStore = useMenuStore()
const lang = ref([
    {
        name: '简体中文',
        value: 'zh-cn',
    },
    {
        name: 'English',
        value: 'en',
    }
]);
const WechatLoginCode = ref("");
const showWechatLogin = ref(false);
const isWechatLoginResult = ref(false);
const appTitle = ref(import.meta.env.VITE_SYSTEM_TITLE);
const appVersion = ref(import.meta.env.VITE_SYSTEM_VERSION);
const appFeature = ref(import.meta.env.VITE_SYSTEM_FEATURE);
const appSummary = ref(import.meta.env.VITE_SYSTEM_SUMMARY);
const appLoading = ref(getCache(LOADING_IMAGE_CACHE_KEY) || import.meta.env.VITE_LOADING_IMAGE);
const isOtherLogin = import.meta.env.VITE_IS_OTHER_LOGIN === 'true';
const currentYear = new Date().getFullYear();

sysGlobalStore.$subscribe((_mutation, state) => {
    document.documentElement.classList[state.sysDark ? 'add' : 'remove']('dark');
    locale.value = state.sysLang
});

onMounted(() => {
    authStore.$reset();
    menuStore.$reset();
    sysViewTagsStore.$reset();
    sysKeepAliveStore.$reset();

    fetchApiData();

    console.log('欢迎');
    console.log('欢迎');
    console.log('热烈欢迎');
    console.log('平台是基于Python+VUE3语言研发，前端在Fc-admin脚手架上开发的前端项目，后台采用FastAPI框架开发的Restful API');
    console.log('来到智行工具平台，有问题请联系管理员：高明亮');
    console.log('作者博客：https://pygo.space/');
    console.log('作者邮箱：gaoming971366@163.com');
});

// 请求数据API
const fetchApiData = async () => {
  const cachedLoading = getCache(LOADING_IMAGE_CACHE_KEY);
  if (cachedLoading) appLoading.value = cachedLoading;

  const response = await SystemInfoApi({"name": "salary"});
  if (response.data) {
    const res = response as { data: SystemInfoModel }; // declare
    appTitle.value = res.data?.title;
    appVersion.value = res.data?.version;
    appFeature.value = res.data?.feature;
    appSummary.value = res.data?.summary;

    const remoteLoading = res.data?.loading;
    if (remoteLoading) {
      appLoading.value = remoteLoading;
      setCache(LOADING_IMAGE_CACHE_KEY, remoteLoading);
      const loadingImg = document.querySelector<HTMLImageElement>('.app-loading__logo img');
      if (loadingImg) loadingImg.src = remoteLoading;
    }
  }
};

const configLang = (command: any) => {
    sysGlobalStore.sysLang = command.value
};

const wechatLogin = () => {
    showWechatLogin.value = true;
    WechatLoginCode.value = "Admin-Token-" + new Date().getTime();
    isWechatLoginResult.value = false;
    setTimeout(() => {
        isWechatLoginResult.value = true
    }, 3000)
};
</script>

<style scoped>
.login_bg {
    width: 100%;
    height: 100%;
    background: #fff;
    display: flex;
}

.login_adv {
    width: 33.33333%;
    background-color: #555;
    background-size: cover;
    background-position: center center;
    background-repeat: no-repeat;
    position: relative;
}

.login_adv__title {
    color: #fff;
    padding: 40px;
    position: absolute;
    top: 0px;
    left: 0px;
    right: 0px;
    z-index: 2;
    line-height: 2.3;
    p {
      font-size: 16px;
    }
}

.login_adv__title__title {
    font-size: 45px;
    font-weight: bold;
}

.login_adv__title__feature {
    font-size: 28px;
    margin-top: 10px;
    font-weight: normal;
}

.login_adv__title__summary {
    color: rgba(255, 255, 255, 0.8);
    font-size: 18px;
    margin-top: 10px;
    font-weight: normal;
}

.login_adv__title p {
    font-size: 14px;
    margin-top: 10px;
    line-height: 1.8;
    color: rgba(255, 255, 255, 0.6);
}

.login_adv__title div {
    margin-top: 10px;
    display: flex;
    align-items: center;
}

.login_adv__title div span {
    margin-right: 15px;
}

.login_adv__title div i {
    font-size: 40px;
}

.login_adv__title div i.add {
    font-size: 20px;
    color: rgba(255, 255, 255, 0.6);
}

.login_adv__bottom {
    font-size: 16px;
    position: absolute;
    left: 0px;
    right: 0px;
    bottom: 0px;
    color: #fff;
    padding: 40px;
    background-image: linear-gradient(transparent, #000);
    z-index: 3;
}

.login_adv__mask {
    position: absolute;
    top: 0px;
    left: 0px;
    right: 0px;
    bottom: 0px;
    background: rgba(0, 0, 0, 0.5);
    z-index: 1;
}

.login_main {
    flex: 1;
    overflow: auto;
    display: flex;
}

.login-form {
    width: 400px;
    margin: auto;
    padding: 10px 0;
}

.login-header {
    margin-bottom: 40px;
}

.login-header .logo {
    display: flex;
    align-items: center;
}

.login-header .logo img {
    width: 55px;
    height: 55px;
    vertical-align: bottom;
    margin-right: 10px;
}

.login-header .logo label {
    font-size: 26px;
    font-weight: bold;
}

.login-oauth {
    display: flex;
    justify-content: space-around;
}

.bottom-info {
    margin-top: 10px;
}

.login-form .el-divider {
    margin-top: 40px;
}

.login-form:deep(.el-tabs) .el-tabs__header {
    margin-bottom: 25px;
}

.login-form:deep(.el-tabs) .el-tabs__header .el-tabs__item {
    font-size: 14px;
}

.login-form:deep(.login-forgot) {
    text-align: right;
}

.login-form:deep(.login-forgot) a {
    color: var(--el-color-primary);
}

.login-form:deep(.login-forgot) a:hover {
    color: var(--el-color-primary-light-3);
}

.login-form:deep(.login-reg) {
    font-size: 14px;
    color: var(--el-text-color-primary);
}

.login-form:deep(.login-reg) a {
    color: var(--el-color-primary);
}

.login-form:deep(.login-reg) a:hover {
    color: var(--el-color-primary-light-3);
}

.login_config {
    position: absolute;
    top: 20px;
    right: 20px;
}

.login-form:deep(.login-msg-yzm) {
    display: flex;
    width: 100%;
}

.login-form:deep(.login-msg-yzm) .el-button {
    margin-left: 10px;
    --el-button-size: 42px;
}

.qrCodeLogin {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    position: relative;
    padding: 20px 0;
}

.qrCodeLogin img.qrCode {
    background: #fff;
    padding: 20px;
    border-radius: 10px;
}

.qrCodeLogin p.msg {
    margin-top: 15px;
}

.qrCodeLogin .qrCodeLogin-result {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    text-align: center;
    background: var(--el-mask-color);
}

@media (max-width: 1200px) {
    .login-form {
        width: 340px;
    }
}

@media (max-width: 1000px) {
    .login_main {
        display: block;
    }

    .login_main .login_config {
        position: static;
        padding: 20px 20px 0 20px;
        text-align: right;
    }

    .login-form {
        width: 100%;
        padding: 20px 40px;
    }

    .login_adv {
        display: none;
    }
}
</style>
