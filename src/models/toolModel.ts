// - - - - - - - - - - - - - - - - - - - - - [文档工具] - - - - - - - - - - - - - - - - - - - - - - -
/**
 * PDF转WORD>基础模型
 */
export interface __Pdf2WordModelBase {
    md5: string;
    mode: boolean;
    start: number;
    end: number;
    pages: string;
}

/**
 * PDF转WORD>转换任务
 */
export interface Pdf2WordTaskModel {
    md5: string;
    name: string;
    transfer: 'configuring' | 'pending' | 'processing' | 'succeeded' | 'failed';
    progress: number;
    message?: string;
    errorCode?: string;
    errorMessage?: string;
    errorDetail?: { code?: string; message?: string; detail?: Record<string, any> } | string;
    pageCount: number;
    fileSize: number;
    transferUrl: string;
    storeUrl: string;
}

/**
 * PDF转WORD>列表
 */
export interface Pdf2WordModelList extends __Pdf2WordModelBase, Pdf2WordTaskModel {
    id: number;
    storeName: string;
    transferName: string;
    transferTime: string;
    createRtx: string;
    createTime: string;
}

/**
 * PDF转WORD>单文件转换配置
 */
export interface Pdf2WordTaskOption {
    password: string;
    mode: boolean;
    start: number | null;
    end: number | null;
    pages: string;
}

/**
 * PDF转WORD>保存配置参数
 */
export interface Pdf2WordConfigModel {
    md5: string;
    password?: string;
    mode?: boolean;
    start?: number | null;
    end?: number | null;
    pages?: string;
}

/**
 * PDF转WORD>启动转换参数
 */
export interface Pdf2WordStartModel {
    md5: string;
    password?: string;
    mode?: boolean;
    start?: number | null;
    end?: number | null;
    pages?: string;
}

/**
 * PDF转WORD>详情
 */
export interface Pdf2WordModelDetail extends __Pdf2WordModelBase {}
