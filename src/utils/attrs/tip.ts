/**
 * @description 表单校验tip信息
 * @author: pygo
 * @date 2025-12-25
 * */

/*
系统.用户
*/
export let UserTip = {
    addRtxId: "只允许包含大小写英文字母、数字、连字符(-)和点(.)（不能包含空格、标点等特殊字符），示例：mingliang.gao",
    role: "用户系统菜单权限，只有分配了权限才有可以登录",
    editRtxId: "账号为系统用户唯一标识，注册后不可修改",
}

/*
系统.角色
*/
export let RoleTip = {
    addEngname: "只允许包含大小写英文字母、数字、连字符(-)和点(.)（不能包含空格、标点等特殊字符），示例：tool-ALL",
    editEngname: "角色信息唯一标识，不允许修改"
}

/*
系统.菜单
*/
export let MenuTip = {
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

