import { defineStore } from 'pinia';
import { getCache, setCache } from '@/utils/cache';
import type { SystemInfoModel } from '@/models/X';

const FAVICON_CACHE_KEY = import.meta.env.VITE_FAVICON_CACHE_KEY || 'system_favicon_icon';
const LOGO_CACHE_KEY = import.meta.env.VITE_LOGO_CACHE_KEY || 'system_logo_icon';
const LOADING_CACHE_KEY = import.meta.env.VITE_LOADING_CACHE_KEY || 'system_loading_image';

type IconKey = 'favicon' | 'logo' | 'loading';

export const useSysIconStore = defineStore('sysIcon', {
    state: () => ({
        favicon: getCache(FAVICON_CACHE_KEY) || import.meta.env.VITE_FAVICON_ICON || '/favicon.ico',
        logo: getCache(LOGO_CACHE_KEY) || import.meta.env.VITE_LOGO_ICON || '/img/logo.png',
        loading: getCache(LOADING_CACHE_KEY) || import.meta.env.VITE_LOADING_IMAGE || '/img/loading.png'
    }),
    actions: {
        applySystemInfo(data: Partial<SystemInfoModel>) {
            this.apply('favicon', data?.favicon, FAVICON_CACHE_KEY);
            this.apply('logo', data?.logo, LOGO_CACHE_KEY);
            this.apply('loading', data?.loading, LOADING_CACHE_KEY);
            this.syncDom();
        },
        apply(key: IconKey, value: string | undefined, cacheKey: string) {
            if (!value) return;
            this[key] = value;
            setCache(cacheKey, value);
        },
        syncDom() {
            const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
            if (favicon) favicon.href = this.favicon;
            const loading = document.querySelector<HTMLImageElement>('.app-loading__logo img');
            if (loading) loading.src = this.loading;
        }
    }
});
