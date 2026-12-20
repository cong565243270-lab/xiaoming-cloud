// 此适配器只使用手写的通用界面示例，未匹配的接口也不会发出网络请求。
import { menus, pages } from './menu.js'
const day = new Date().toLocaleDateString('sv-SE')
const info = {
  user:{id:1,nickname:'体验访客',username:'visitor'}, roles:['只读体验'],
  perms:pages.map(p=>p.component.split('/').slice(0,2).join(':')+':list'),
  menus,company:{name:'小明云'},uiSettings:null
}
const cards = [
  ['sales','本月销售额','/scm/sales'],['purchase','本月采购额','/scm/purchase'],
  ['receivable','应收余额','/fin/ar'],['payable','应付余额','/fin/ap'],
  ['toShip','待发货','/scm/sales'],['wip','生产中','/mes/wo']
].map(([key,label,link],i)=>({key,label,link,kind:i<4?'MONEY':'COUNT',value:0}))
const notices = [
  ['欢迎使用小明云 ERP 在线工作台','通过功能导航进入不同模块。公共体验仅展示通用示例，订单和报价列表为空。'],
  ['使用菜单搜索快速打开页面','点击顶部搜索按钮，输入“库存”或“设备”，即可打开对应的业务页面。'],
  ['个性化界面设置','点击右上角的设置图标，可以切换菜单布局、界面主题和紧凑模式。']
].map(([title,content],i)=>({id:i+1,title,content,read:true,type:'NOTICE',pinned:i===0,publishTime:day+' 09:00:00',publisherName:'系统'}))
const warehouses=['办公用品库','备用物资库'].map((name,i)=>({id:i+1,code:'W0'+(i+1),name,type:'NORMAL',address:i?'B 区':'A 区',sort:i+1,status:1,remark:'示例'}))
const stock=[['文件夹','A4','个',48],['白板笔','黑色','支',32],['订书机','标准型','台',6],['无线鼠标','USB','个',12],['键盘','标准型','个',8],['笔记本','A5','本',64]]
  .map(([name,spec,unit,qty],i)=>({id:i+1,materialId:i+1,materialName:name,name,materialCode:'M00'+(i+1),code:'M00'+(i+1),spec,unit,unitName:unit,qty,category:'OTHER',status:1,warehouseId:i%2+1,warehouseName:warehouses[i%2].name,locationCode:'A-0'+(i+1),frozenQty:0}))
const centers=['一号工作中心','二号工作中心'].map((name,i)=>({id:i+1,code:'WC-0'+(i+1),name,status:1,sort:i+1}))
const devices=['工作终端','移动终端','网络设备'].map((name,i)=>({id:i+1,code:'EQ-0'+(i+1),name,status:i===2?'IDLE':'RUNNING',location:i?'B 区':'A 区',workCenterId:i%2+1,workCenterName:centers[i%2].name}))
const dict = {
  sys_notice_type:{NOTICE:'公告'},sys_common_status:{1:'启用',0:'停用'},
  wms_warehouse_type:{NORMAL:'普通仓'},wms_material_category:{OTHER:'其他'},
  mes_equipment_status:{RUNNING:'运行中',IDLE:'闲置'}
}
const records={
  '/system/notice/my':notices,'/wms/stock':stock,'/wms/stock/summary':stock,
  '/wms/warehouse':warehouses,'/wms/material':stock,'/mes/work-center':centers,
  '/mes/equipment':devices
}
export { stock, devices, warehouses }
function matches(rows,p){
  return rows.filter(r=>['warehouseId','materialId','workCenterId','category','type','status','read'].every(k=>
    p[k]==null||p[k]===''||String(r[k])===String(p[k])) &&
    Object.values(r).join(' ').toLowerCase().includes(String(p.keyword||p.materialKeyword||'').trim().toLowerCase()))
}
function read(url,p) {
  if(url==='/auth/config')return {systemName:'小明云',demoMode:true,showDemoAccount:false}
  if(url==='/auth/info')return info
  if(url==='/auth/menus')return menus
  if(url==='/dashboard/business')return cards
  if(url==='/dashboard/todos')return []
  if(url.endsWith('/unread-count'))return 0
  if(url.startsWith('/system/dict/data/type/'))return Object.entries(dict[url.split('/').pop()]||{}).map(([value,label])=>({value,label}))
  if(url.startsWith('/system/notice/my/'))return notices.find(n=>n.id===Number(url.split('/').pop()))
  if(url==='/wms/stock/total')return {qty:matches(stock,p).reduce((n,r)=>n+r.qty,0)}
  if(url==='/profile/table-settings')return {}
  if(url.startsWith('/profile/settings/'))return null
  if(url.endsWith('/options'))return matches(records[url.slice(0,-8)]||[],p)
  if(url.endsWith('/tree')||url.endsWith('/list')||url.includes('attachment'))return []
  if(records[url]||p.current!=null||p.size!=null||url==='/system/message'){
    const rows=matches(records[url]||[],p)
    const current=Number(p.current||1),size=Number(p.size||20)
    return {records:rows.slice((current-1)*size,current*size),total:rows.length,current,size}
  }
  return []
}
export default async function adapter(config){
  const {url,params={},method}=config
  const data=method==='get'?{code:200,data:structuredClone(read(url,params))}:{code:403,msg:'在线体验仅供浏览'}
  return {config,status:200,statusText:'OK',headers:{},data}
}
