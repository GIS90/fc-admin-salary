/**
 * @description 表单校验tip信息
 * @author: pygo
 * @date 2026-11-27
 * */


/*
通用提示
*/
export let CommonTip = {
    orderId: "数值越小排序越靠前，默认 1，最大值为",
}


/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * [系统] * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */
/* 权限.用户 */
export let SystemUserTip = {
    addRtxId: "只允许包含大小写英文字母、数字、连字符(-)和点(.)（不能包含空格、标点等特殊字符），示例：mingliang.gao",
    role: "用户系统菜单权限，只有分配了权限才有可以登录",
    editRtxId: "账号为系统用户唯一标识，注册后不可修改",
}

/* 权限.角色 */
export let SystemRoleTip = {
    addEngname: "只允许包含大小写英文字母、数字、连字符(-)和点(.)（不能包含空格、标点等特殊字符），示例：tool-ALL",
    editEngname: "角色信息唯一标识，不允许修改"
}

/* 权限.菜单 */
export let SystemMenuTip = {
    name: "系统唯一标识，须与内置组件名一致，否则将导致缓存失效；采用全英文名称，大驼峰命名方式（注：需与父节点连接映射），示例：SystemMainMenu",
    isKeepAlive: "开启缓存后，每次切换标签页时页面内容不会重新加载",
    isHide: "菜单不显示在导航中，但用户仍可通过地址访问",
    isAffix: "固定到标签栏，不允许在标签栏中关闭",
    isFull: "全屏显示；开启后标签页不显示页脚",
    isBreadcrumb: "是否在面包屑菜单中显示，默认开启，不允许调整",
    typeMENU: "功能菜单，用于菜单分类、功能展示等",
    typeLINK: "外链接菜单，需要配置外链接地址到路由地址，示例：https://www.baidu.com",
    typeBUTTON: "暂不支持",
    pathLINK: "配置外部链接地址到路由，示例：https://www.baidu.com",
    typeCOMPONENT: "配置的菜单路由地址，以/开头，示例：/system/main/menu",
    redirect: "菜单重定向地址，示例：/system/main/menu",
    editId: "菜单唯一标识，系统不允许修改",
}

/* 配置.接口 */
export let SystemApiTip = {
    endpointAdd: "EndPoint需全局唯一，重复将无法新增",
    endpointEdit: "EndPoint为接口唯一标识，不允许修改",
}

/* 配置.报表 */
export let SystemReportTip = {
    name: "报表唯一标识，建议采用驼峰式写法，新增后不可用修改字段，示例：SystemMainUser",
}

/* 配置.数据字典 */
export let SystemDictTip = {
    addKey: "数据字典分类唯一标识，设定后不允许修改，允许大小写英文字母、数字、连字符(-)和点(.)的组合",
    editKey: "数据字典分类唯一标识，设定后不允许修改",
    addEnum: "字典枚举唯一标识，设定后不允许修改，允许大小写英文字母、数字、连字符(-)和点(.)的组合",
    editEnum: "数据字典枚举唯一标识，设定后不允许修改",
}

/* 配置.系统参数 */
export let SystemXtcsTip = {
    addKey: "只允许包含大写英文字母、数字和连字符(-)，请依据规则进行填写，示例：PARAMETER-NAME",
    editKey: "系统参数唯一标识，不允许修改",
    typeFile: "参数类型为「文件」时，参数值需上传文件，保存云存储地址",
    uploadSuccess: "上传成功后自动填充云存储文件地址",
}

/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * [工资] * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */
/* 消息通知.通用 */
export let SalaryNotifyTip = {
    checkSheet: "需要勾选后才能发送消息，并配置对应的消息标题与消息列头",
    switchSheet: "切换Sheet以设置对应的消息标题与消息列头，修改后请先保存再切换",
}

/* 消息通知.钉钉 */
export let SalaryDtalkTip = {
    robotDefault: "默认选中「Robot配置」中设置为默认的机器人",
    sendByUser: "系统将按行逐条推送消息，受发送机制影响，用户接收时间可能存在秒级延迟差异",
}

/* 消息通知.企业微信 */
export let SalaryQywxTip = {
    robotDefault: "默认选中「Robot配置」中设置为默认的机器人",
    sendByUser: "系统将按行逐条推送消息，受发送机制影响，用户接收时间可能存在秒级延迟差异",
}

/* 消息通知.邮件 */
export let SalaryEmailTip = {
    serverDefault: "默认选中「邮件服务」中设置为默认的服务",
    sendByEmail: "系统将按行逐条推送消息，受发送机制影响，用户接收时间可能存在秒级延迟差异",
}

/* 消息通知.消息模板 */
export let SalaryMessageTemplateTip = {
    titleLevel: "标题级别，一级字体最大，随级别数字增大，字体依次递减",
    detailDot: "开启后每条明细内容前会显示“ • ”标识",
    tableDirection: "横向模式为“表头+数据行”结构，纵向模式为“键值两列”结构。",
    cellWidth: "单元格宽度，单位px，范围40-400，增加/减少粒度为10，支持手工数字写入",
    cellHeight: "单元格高度，单位px，范围20-120，增加/减少粒度为5，支持手工数字写入",
    labelBold: "开启后横向表头或纵向第一列的工资项名以加粗显示。",
    contentFontSize: "表格内容字体大小，单位px，范围10-24。",
    endingFontSize: "结束语字体大小，单位px，范围10-24。",
}

/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * [工具] * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */
/* 文档工具.PDF转WORD配置 */
export let ToolPdf2WordTip = {
    subtitle: "按文件设置密码与页码，保存后在列表点击“开始转换”",
    pageRange: "页码从 1 开始；全部/范围模式下留空表示转换全部页面。配置仅保存页码设置，密码仅在当前页面临时保存。",
    password: "刷新页面后需重新填写密码",
    pages: "支持英文逗号分隔的页码与页码范围",
    steps: [
        {
            title: "上传PDF文件",
            desc: "点击「上传PDF」选择需要转换的文件，仅支持 .pdf 格式。上传成功后文件进入「待配置」状态。"
        },
        {
            title: "设置转换参数",
            desc: "点击操作列的「设置」图标，按文件填写PDF密码，并选择全部/页码范围或指定页码，保存后配置生效。"
        },
        {
            title: "开始转换",
            desc: "点击操作列的「开始转换」按钮提交任务，任务状态依次变为「待转换」「转换中」，可在进度列查看进度。"
        },
        {
            title: "查看转换结果",
            desc: "转换成功后操作列会出现结果下载图标，可下载生成的 Word 文档；原始PDF随时可通过下载图标获取。"
        },
        {
            title: "删除任务",
            desc: "勾选数据后可批量删除，也可在操作列单条删除；删除为软删除，删除后不再显示。"
        }
    ],
    warnings: [
        "1、仅支持带文本层的PDF文件，扫描件需先完成OCR识别后再上传。",
        "2、保存配置不会启动转换，必须再点击操作列的「开始转换」。",
        "3、PDF密码仅在当前页面临时保存，刷新页面后需要重新填写。",
        "4、转换失败时可查看列表中的失败原因，调整配置后重新点击「开始转换」。"
    ]
}

/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * [设置] * * * * * * * * * * * * * * * * * * * * * * * * * * * * * */
/* 个人设置.账号信息 */
export let SetterProfileTip = {
    userId: "账号信息用于登录，系统不允许修改",
}

