import { RequestIDModels } from "@/models/X";

// - - - - - - - - - - - - - - - - - - - - - [权限管理] - - - - - - - - - - - - - - - - - - - - - -
/**
 * 用户管理>基础模型
 */
export interface __UserModelBase {
    rtxId: string;
    md5: string;
    name: string;
    sex: string;
    email: string;
    phone: string;
    avatar: string;
    introduction: string;
    department: string;
}

/**
 * 用户管理>列表
 */
export interface UserModelList extends __UserModelBase{
    id: number;
    createTime: string;
    createRtx: string;
    status: boolean;
}

/**
 * 用户管理>编辑
 */
export interface UserModelDetail extends __UserModelBase{
    role: [];
}

/**
 * 角色管理>基础模型
 */
export interface __RoleModelBase {
    engname: string;
    chnname: string;
    md5: string;
    introduction: string;
    orderId?: number;
    createTime: string;
    createTtx: string;
}

/**
 * 角色管理>列表
 */
export interface RoleModelList extends __RoleModelBase {
    id: number;
}

/**
 * 角色管理>编辑
 */
export interface RoleModelDetail extends __RoleModelBase {
    authority: [];
}

/**
 * 角色管理>菜单树
 */
export interface RoleAuthTreeModel {
    id: number;
    pid: number;
    disabled: boolean;
    label: string;
    name: string;
    md5: string;
    path: string;
    children: [];
}

/**
 * 角色管理>菜单权限更新
 */
export interface RoleAuthUpdateModel extends RequestIDModels {
    md5: string;
}

// - - - - - - - - - - - - - - - - - - - - - [系统配置] - - - - - - - - - - - - - - - - - - - - - -
/**
 * 系统参数>基础模型
 */
export interface XtcsModelBase {
    key: string;
    class ?: string;
    type: string;
    remark: string;
    value: string;
    orderId ?: number;
}

/**
 * 系统参数>编辑
 */
export interface XtcsModelDetail extends XtcsModelBase {
    md5: string;
}

/**
 * 系统参数>列表
 */
export interface XtcsModelList extends XtcsModelBase {
    id: number;
    md5: string;
    lock: boolean;
}

/**
 * 系统参数>查看
 */
export interface XtcsModelView extends XtcsModelBase {
    md5: string;
    createTime: string;
    createRtx: string;
    updateTime: string;
    updateRtx: string;
}

/**
 * 字典>分类模型.基础
 */
export interface DictKeyBaseModel {
    key: string;
    value: string;
    orderId?: number;
}

/**
 * 字典>分类模型.详情
 */
export interface DictKeyDetailModel extends DictKeyBaseModel {
    md5: string;
}

/**
 * 字典>分类模型.列表
 */
export interface DictKeyListModel extends DictKeyBaseModel {
    id: number;
    md5: string;
    lock: boolean;
}

/**
 * 字典>枚举模型.基础
 */
export interface DictEnumBaseModel {
    name: string;
    key: string;
    value: string;
    remark: string;
    orderId?: number;
}

/**
 * 字典>枚举模型.详情
 */
export interface DictEnumDetailModel extends DictEnumBaseModel {
    md5: string;
}

/**
 * 字典>枚举模型.列表
 */
export interface DictEnumListModel extends DictEnumBaseModel{
    id: number;
    md5: string;
    lock: boolean;
}

// - - - - - - - - - - - - - - - - - - - - - [系统维护] - - - - - - - - - - - - - - - - - - - - - -
/**
 * 任务中心>基础模型
 */
export interface __TaskModelBase {
    rtxId: string;
    api: string;
    name: string;
    data: string;
    task: string;
    cost: number;
    createTime: string;
}

/**
 * 任务中心>列表
 */
export interface TaskModelList extends __TaskModelBase{
    id: number;
    md5: string;
    dataText: string;
    taskText: string;
}

/**
 * 任务中心>查看
 */
export interface TaskModelDetail extends __TaskModelBase{
    md5: string;
}


/**
 * 系统日志>基础模型
 */
export interface __LogModelBase {
    rtxId: string;
    ip: string;
    blueprint: string;
    apiName: string;
    endPoint: string;
    method: string;
    path: string;
    url: string;
    params: string;
    hostUrl: string;
    cost: number;
    createTime: string;
    createDate: string;
}

/**
 * 系统日志>列表
 */
export interface LogModelList extends __LogModelBase{
    id: number;
    md5: string;
    tag: string;
}

/**
 * 系统日志>查看
 */
export interface LogModelDetail extends __LogModelBase{
    md5: string;
}


/**
 * 部门架构>部门树
 */
export interface DepartmentNode {
    id: number;
    label: string;
    md5: string;
    description: string;
    pid: number;
    leaf: boolean;
    disabled: boolean;
    deptPath: boolean;
    manageRtx: string[];
    orderId ?: number;
    children: DepartmentNode[];
}

export interface DepartmentDragNode {
    md5: string;
    pid: number;
}


/**
 * 头像管理>基础模型
 */
export interface __AvatarModelBase {
    name: string;
    type: string;
    summary: string;
    tag: string;
    url: string;
    orUrl: string;
    format: string;
    width: number;
    height: number;
    size: number;
    lock: boolean;
    status: boolean;
}

/**
 * 头像管理>列表（tag为后台返回的标签列表）
 */
export interface AvatarModelList extends Omit<__AvatarModelBase, 'tag'> {
    id: number;
    md5: string;
    tag: string[];
    count: number;
    favorite: number;
    createRtx: string;
    createTime: string;
}

/**
 * 头像管理>查看/编辑
 */
export interface AvatarModelDetail extends __AvatarModelBase {
    md5: string;
    count: number;
    favorite: number;
    createRtx: string;
    createTime: string;
}

// - - - - - - - - - - - - - - - - - - - - - [系统维护>Redis缓存管理] - - - - - - - - - - - - - - - - - - - - - -
/**
 * Redis连接配置>列表
 */
export interface RedisConfigModelList {
    id: number;
    md5: string;
    name: string;
    host: string;
    port: number;
    db: number;
    password?: string;
    orderId: number;
    summary?: string;
    lock: boolean;
    lockText?: string;
    createTime?: string;
    createRtx?: string;
}

/**
 * Redis连接配置>新增/编辑
 */
export interface RedisConfigForm {
    md5?: string;
    name: string;
    host: string;
    port: number;
    db: number;
    password?: string;
    orderId: number;
    summary?: string;
    lock: boolean;
}

/**
 * Redis清理规则>列表
 */
export interface RedisRuleModelList {
    id: number;
    md5: string;
    name: string;
    redisMd5: string;
    configName?: string;
    match: string;
    pattern: string;
    maxKeys: number;
    summary?: string;
    lock: boolean;
    lockText?: string;
    orderId: number;
    lastCleanTime?: string;
    lastCleanCount: number;
    createTime?: string;
}

/**
 * Redis清理规则>新增/编辑
 */
export interface RedisRuleForm {
    md5?: string;
    name: string;
    redisMd5: string;
    match: string;
    pattern: string;
    maxKeys: number;
    summary?: string;
    lock: boolean;
    orderId: number;
}

/**
 * Redis键值浏览>列表
 */
export interface RedisKeyValueModel {
    key: string;
    type: string;
    ttl: number;
    ttlText: string;
    value: string;
}

// - - - - - - - - - - - - - - - - - - - - - [系统配置>报表配置] - - - - - - - - - - - - - - - - - - - - - -
/**
 * 系统报表>基础模型
 */
export interface ReportModelBase {
    name: string;
    table: string;
    remark?: string;
    orderId?: number;
}

/**
 * 系统报表>编辑
 */
export interface ReportModelDetail extends ReportModelBase {
    md5: string;
}

/**
 * 系统报表>列表
 */
export interface ReportModelList extends ReportModelBase {
    id: number;
    md5: string;
}

/**
 * 系统报表>查看
 */
export interface ReportModelView extends ReportModelBase {
    md5: string;
    createTime: string;
    createRtx: string;
    updateTime: string;
    updateRtx: string;
}

/**
 * 系统报表字段>基础
 */
export interface ReportFieldModelBase {
    field: string;
    nameZh: string;
    nameCh: string;
    xtbb: string;
    remark?: string;
    width?: number;
    mode?: boolean;
    align?: string;
    fixed?: string;
    list?: boolean;
    listType?: string;
    export?: boolean;
    exportType?: string;
    null?: boolean;
    idAuto?: boolean;
    extend?: boolean;
    sortable?: boolean;
    filter?: string;
    orderId?: number;
}

/**
 * 系统报表字段>列表
 */
export interface ReportFieldModelList extends ReportFieldModelBase {
    id: number;
    md5: string;
}

/**
 * 系统报表字段>详情（含md5，用于更新）
 */
export interface ReportFieldModelDetail extends ReportFieldModelBase {
    md5: string;
}

// - - - - - - - - - - - - - - - - - - - - - [系统配置>API管理] - - - - - - - - - - - - - - - - - - - - - -
/**
 * API管理>基础模型
 */
export interface __ApiModelBase {
    md5: string;
    blueprint: string;
    apiname: string;
    endpoint: string;
    path: string;
    method: string;
    short?: string;
    long?: string;
    orderId?: number;
}

/**
 * API管理>列表
 */
export interface ApiModelList extends __ApiModelBase {
    id: number;
    createRtx: string;
    createTime: string;
}

/**
 * API管理>编辑
 */
export interface ApiModelDetail extends __ApiModelBase {}


