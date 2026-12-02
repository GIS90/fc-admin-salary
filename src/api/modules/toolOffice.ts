import http from "@/api";
import { ResultPage } from "../utils/models";
import {
    Pdf2WordConfigModel, Pdf2WordModelList, Pdf2WordTaskModel, Pdf2WordStartModel
} from "@/models/toolModel";
import { RequestMd5Model, RequestMd5Models } from "@/models/X";


/* * * * * * * * * * * * * * * * * * * * * * * * * * * [文档工具>PDF2WORD] * * * * * * * * * * * * * * * * * * * * * * * * * */
// [GET]列表
export const ToolOfficeP2WListApi = (params: any) => {
    return http.get<ResultPage<Pdf2WordModelList>>('/tool/office/pdf2word.list', params);
};

// [GET]详情
export const ToolOfficeP2WApi = (params: RequestMd5Model) => {
    return http.get<Pdf2WordTaskModel>('/tool/office/pdf2word', params);
};

// [POST]上传PDF并异步转换
export const ToolOfficeP2WConvertApi = (formData: FormData) => {
    return http.post<Pdf2WordTaskModel>('/tool/office/pdf2word.convert', formData);
};

// [POST]保存已上传PDF的转换配置（不启动转换）
export const ToolOfficeP2WConfigApi = (params: Pdf2WordConfigModel) => {
    return http.post<Pdf2WordTaskModel>('/tool/office/pdf2word.config', params);
};

// [POST]启动已上传PDF的转换
export const ToolOfficeP2WStartApi = (params: Pdf2WordStartModel) => {
    return http.post<Pdf2WordTaskModel>('/tool/office/pdf2word.start', params);
};

// [GET]转换任务进度
export const ToolOfficeP2WTaskApi = (params: RequestMd5Model) => {
    return http.get<Pdf2WordTaskModel>('/tool/office/pdf2word.task', params);
};

// [GET]下载原始PDF或转换结果
export const ToolOfficeP2WDownloadApi = (md5: string, kind: 'docx' | 'source' = 'docx') => {
    return http.downloadGet('/tool/office/pdf2word.download', { md5, kind });
};

// [DELETE]单条删除
export const ToolOfficeP2WDeleteApi = (params: RequestMd5Model) => {
    return http.delete('/tool/office/pdf2word.soft', params);
};

// [PUT]批量删除
export const ToolOfficeP2WsDeleteApi = (params: RequestMd5Models) => {
    return http.put('/tool/office/pdf2word.batch.soft', params);
};
