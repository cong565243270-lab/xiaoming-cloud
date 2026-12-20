// 公共工作台只加载清单中的 ERP 页面。
const catalog = [
  ['ai','AI 智能助手','RobotOutlined',[
    ['chat','AI 问数'],['extract','智能录入'],['cleanse','数据整理'],['report','智能报告']
  ]],
  ['scm','购销管理','ShoppingCartOutlined',[
    ['customer','客户管理'],['supplier','供应商管理'],['quotation','销售报价'],['sales','销售订单'],['purchase','采购订单']
  ]],
  ['wms','仓储管理','DatabaseOutlined',[
    ['stock','库存查询'],['warehouse','仓库管理'],['material','物料资料'],['flow','库存流水']
  ]],
  ['mes','生产管理','ToolOutlined',[
    ['wo','生产工单'],['workCenter','工作中心'],['equipment','设备台账'],['maintenance','设备维保']
  ]],
  ['fin','财务管理','AccountBookOutlined',[
    ['voucher','记账凭证'],['ar','应收管理'],['ap','应付管理'],['claim','费用报销']
  ]],
  ['hr','人事管理','TeamOutlined',[
    ['position','岗位管理'],['employee','员工档案'],['training','培训管理']
  ]]
]
let id=900000
export const menus=catalog.map(([path,name,icon,entries])=>({
  id:id++, path,name,icon,type:'M',visible:1,
  children:entries.map(([key,title])=>({
    id:id++,name:title,type:'C',visible:1,path:key,component:`${path}/${key}/index`
  }))
}))
export const pages=menus.flatMap(m=>m.children)
