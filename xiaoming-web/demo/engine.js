import { classify } from './intent.js'
import { stock, devices, warehouses } from './adapter.js'
export { stock, devices, warehouses }
export const questions=['哪些物料需要补货？','有哪些设备空闲？','办公用品库里有什么？','帮我生成运营简报']
export const actions=[
  {key:'chat',label:'AI 问数',hint:'用一句话查库存和设备'},
  {key:'extract',label:'智能录入',hint:'把领用说明转为明细'},
  {key:'cleanse',label:'数据整理',hint:'发现重复，统一物料名称'},
  {key:'report',label:'智能报告',hint:'生成库存与设备简报'}
]
const aliases=[['资料夹'],['白板水笔'],['订书器'],['鼠标','无线滑鼠'],['电脑键盘'],['记事本']]
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s_-]/g,'')
const names=stock.flatMap((r,i)=>[r.name,r.code,...aliases[i]].map(n=>[norm(n),r])).sort((a,b)=>b[0].length-a[0].length)
const number=s=>{
  if(/^\d+$/.test(s))return Number(s)
  const d='零一二三四五六七八九',str=s.replace('两','二')
  if(/^[一二三四五六七八九]?十[一二三四五六七八九]?$/.test(str)){
    const [l,r]=str.split('十')
    return (l?d.indexOf(l):1)*10+(r?d.indexOf(r):0)
  }
  return str.length===1&&d.includes(str)?d.indexOf(str):NaN
}
const digits='[0-9零一二三四五六七八九十两]+'
const amountRe=new RegExp('('+digits+')(个|台|支|本|把|件|只|套|盒|张|箱|包)?','g')
const issueAction='领用|领取|申请|需要|领料|申领|领走|取用|领了'
const issuePrefix=new RegExp('^.*?(?:'+issueAction+')[:：]?')
const explicitIssue=new RegExp('^(?:但是?|而是|改为|另外?|再|接着|然后|并|请|先|还)*(?:'+issueAction+')')
const withheldIssue=/(?:^|请|先|暂)别|没有必要|没必要|免领|不要|请勿|勿|切勿|无需|不用|不必|无须|禁止|取消|撤销|暂缓|暂停|推迟|停止|延后|不(?:再|得|能|可|应|想|允许|建议|需要|计划|打算|申请|领|申领|取用|予)|(?:暂|先|尚|仍|还|并|均|都)不|未(?:领|申领|领取|申请)/
export function extract(text){
  const clauses=text.normalize('NFKC').toLowerCase().split(/[。；;\n！!?？]+/)
  const rows=[],warnings=[],withheld=new Set()
  for(const clause of clauses){
    let skipList=false
    const parts=clause.replace(/\s*(?:以及|还有|和|及|并且)\s*/g,'、').split(/[，,、+]/).filter(s=>s.trim())
    for(const part of parts){
      const raw=part.replace(/\s+/g,'')
      // Inspect modifiers before dropping the action prefix, and carry them through bare list items.
      if(withheldIssue.test(raw))skipList=true
      else if(explicitIssue.test(raw))skipList=false
      if(skipList){
        for(const [key,item] of names)if(raw.includes(key))withheld.add(item.id)
        warnings.push('未录入（否定、取消或暂缓领用）：'+part.trim())
        continue
      }
      const line=raw.replace(issuePrefix,'')
      const found=names.find(([key])=>line.includes(key))
      if(!found){warnings.push('未匹配物料：'+part.trim());continue}
      const [key,r]=found
      const residual=line.replace(key,'')
      const tokens=[...residual.matchAll(amountRe)]
      const n=tokens.length===1?number(tokens[0][1]):NaN
      if(!Number.isInteger(n)||n<1||n>9999||/[.-]/.test(residual)||names.some(([k])=>residual.includes(k))){
        warnings.push(r.name+' 的数量或品名不明确，请分行填写 1 至 9999 的正整数。');continue
      }
      if(tokens[0][2]&&tokens[0][2]!==r.unit&&tokens[0][2]!=='件'&&!(r.name==='无线鼠标'&&tokens[0][2]==='只')){
        warnings.push(r.name+' 的库存单位为“'+r.unit+'”，请核对单位。');continue
      }
      const repeat=rows.find(x=>x.id===r.id)
      if(repeat)repeat.take+=n
      else rows.push({...r,take:n})
    }
  }
  for(const row of rows){
    if(withheld.has(row.id))warnings.push(row.name+' 同时出现正向和否定或暂缓指令，未录入，请复核。')
  }
  return {rows:rows.filter(row=>!withheld.has(row.id)),warnings}
}
export function clean(text){
  const groups=new Map()
  for(const line of text.split(/[、,，;；\n]+/).map(s=>s.trim()).filter(Boolean)){
    const key=norm(line)
    const item=names.find(([n])=>key===n)?.[1]
    const id=item?.code||'unknown:'+key
    const group=groups.get(id)||{raw:[],item}
    group.raw.push(line)
    groups.set(id,group)
  }
  return [...groups.values()]
}
export function shortage(rows,limit){
  return rows.filter(r=>r.qty<limit).sort((a,b)=>a.qty-b.qty)
}
export function brief(scope,limit){
 const rows=stock.filter(s=>!scope||s.warehouseName===scope)
 const low=shortage(rows,limit)
 const active=devices.filter(d=>d.status==='RUNNING').length
 const idle=devices.filter(d=>d.status==='IDLE')
 const summary=`${scope||'全部仓库'}共 ${rows.length} 种物料，${low.length} 种低于库存线 ${limit}。${low.length?'建议优先复核'+low.map(r=>r.name).join('、')+'的用量。':'当前无需补货。'}`
 const status=`当前 ${devices.length} 台设备中有 ${active} 台运行，运行占比 ${(100*active/devices.length).toFixed(1)}%。${idle.map(d=>d.name+'位于'+d.location+'，当前闲置。').join('')}`
 return {summary,status,rows,low,limit:limit,active,scope:scope}
}

// 工具间只在本页传递草稿，不把输入写入地址或存储。
let handoff
export function prepareTool(data){handoff=data}
export function takeTool(){const data=handoff;handoff=null;return data}
const to=k=>'/ai/'+k
export function ask(question,previous={}){
  const q=question.normalize('NFKC').toLowerCase().replace(/[\s？?！!。]/g,'')
  const result={text:'',rows:[],headers:[],next:questions.slice(0,3),context:{}}
  const itemIds=new Set(names.filter(([key])=>q.includes(key)).map(([,r])=>r.id))
  const wh=warehouses.find(w=>q.includes(w.name)||q.includes(w.name.replace('库','')))
  const high=q.match(new RegExp('(?:大于等于|不少于|不低于|高于|大于|超过|至少|>=?)('+digits+')'))||q.match(new RegExp('('+digits+')(?:件|个|台|支|本)?以上'))
  const cutoff=high||q.match(new RegExp('(?:小于等于|不超过|不高于|低于|少于|不到|不足|补到|补足到|改为|改成|调到|换成|小于|阈值|库存线|下限|<=?)(?:为|是)?('+digits+')'))||q.match(new RegExp('('+digits+')(?:件|个|台|支|本)?(?:以下|以内)'))
  const inclusive=/以上|以下|以内|不少于|不低于|至少|不超过|不高于|等于|[<>]=/.test(q)
  const ranking=/最[低少高多]|排名|排行|前[零一二三四五六七八九十两\d]+|top\d+/.test(q)
  const same=/^(那|再|只|改|换|调|这些|它|具体|其中|看)|呢$/.test(q)
  let intent=classify(q)
  if((itemIds.size||wh||/库存|库房|存量|存货|仓库/.test(q))&&intent!=='low')intent='goods'
  if(/设备|机器|终端|开机率|运行率|空闲|闲置/.test(q))intent='device'
  if(/报[告表]|简报|周报|日报/.test(q))intent='report'
  if(/领用|领取|领料|申领/.test(q))intent='input'
  if(/查重|去重|清洗|规范化/.test(q))intent='clean'
  if(/订单|报价|销售|销量|采购额|供应商|客户|员工|金额|利润|营收|成本|工单|单价|应付|应收|收入|价格|财务|产量/.test(q))intent='empty'
  if(intent==='other'&&same&&previous.intent)intent=previous.intent
  if((cutoff||/补货|短缺|库存预警|库存紧张|库存不够|需要补充|补多少|缺货|最缺/.test(q))&&!['empty','report','input','clean','device'].includes(intent))intent='low'
  if(same&&wh&&previous.intent==='low'&&!/全部/.test(q))intent='low'
  if(intent==='report'&&!/报告|简报|周报|月报|日报|运营|汇总|经营|总结|分析|概览|盘点/.test(q))intent='other'
  if(/天气|几岁|股票|新闻|写诗/.test(q))intent='other'
  if(intent==='goods'||intent==='low'){
    if(/[\d]\.\d|[-−]\d/.test(q))return {...result,text:'库存线仅支持正整数。'}
    if(high||ranking)intent='goods'

    const limit=cutoff?number(cutoff[1]):(same?previous.limit:null)??10
    if(!Number.isInteger(limit)||limit<1||limit>9999)return {...result,text:'请使用 1 至 9999 的整数设置库存线。'}
    const warehouse=wh?.name||(same&&!itemIds.size&&!q.includes('全部')?previous.warehouse:null)
    const filterIds=itemIds.size?itemIds:(same&&cutoff&&!wh?new Set(previous.ids||[]):new Set())
    const pool=stock.filter(r=>(!warehouse||r.warehouseName===warehouse)&&(!filterIds.size||filterIds.has(r.id)))
    const low=intent==='low',ascending=low||/最低|最少/.test(q)
    const eligible=pool.filter(r=>high?(inclusive?r.qty>=limit:r.qty>limit):low?(inclusive?r.qty<=limit:r.qty<limit):true)
    const count=q.match(new RegExp('(?:前|top|最[低少高多]的?)('+digits+')'))
    const take=count?number(count[1]):ranking&&/最[低少高多]/.test(q)?1:eligible.length
    const rows=eligible.sort((a,b)=>ascending?a.qty-b.qty:b.qty-a.qty).slice(0,take)
    result.context={intent,limit,warehouse,ids:[...filterIds]}
    result.text=low?`${warehouse||'全部仓库'}中有 ${rows.length} 种物料低于 ${limit} 的库存线。${rows.length?'按各自计量单位补到该数量，建议如下。':'当前无需补货。'}`:
      `${warehouse||'全部仓库'}匹配 ${pool.length} 种物料。${pool.length>1?'按账面数量降序排列，不同单位不相加。':''}`
    if(high||ranking||(inclusive&&low)){
      const filter=high?(inclusive?'不低于 ':'大于 ')+limit:low?'不超过 '+limit:''
      result.text=(warehouse||'全部仓库')+'中'+(filter?'账面数量'+filter+'的':'')+'物料共 '+eligible.length+' 种。'+(rows.length?'按数量'+(ascending?'升序':'降序')+'显示 '+rows.length+' 种，计量单位见明细。':'')
    }
    if(!pool.length)result.text='当前范围没有匹配的示例物料，请切换仓库或物料。'
    result.headers=['物料','仓库','当前库存',low?'建议补充':'规格']
    result.rows=rows.map(r=>[r.name,r.warehouseName,r.qty+' '+r.unit,low?(limit-r.qty)+' '+r.unit:r.spec])
    result.link=['查看库存','/wms/stock']
    result.next=low?['改成 '+(limit===20?10:20)+' 呢？','只看备用物资库','生成运营简报']:['低于 15 的有哪些？','哪些设备闲置？']
  }else if(intent==='device'){
    const status=/闲|没在用|停用|没开|未运行/.test(q)?'IDLE':/运行中|在用|运转中|开着|正常|正在运行/.test(q)?'RUNNING':''
    const rows=devices.filter(d=>(!status||d.status===status)&&(!devices.some(x=>q.includes(x.name))||q.includes(d.name)))
    const run=devices.filter(d=>d.status==='RUNNING').length
    result.context={intent}
    result.text=`共 ${devices.length} 台设备，${run} 台运行中，${devices.length-run} 台闲置。当前运行占比 ${(100*run/devices.length).toFixed(1)}%。`
    result.headers=['设备','工作中心','位置','状态']
    result.rows=rows.map(d=>[d.name,d.workCenterName,d.location,d.status==='RUNNING'?'运行中':'闲置'])
    result.link=['查看设备台账','/mes/equipment']
    result.next=['只看运行中的设备','查看库存预警','生成运营简报']
  }else if(intent==='empty'){
    result.text='公开体验没有客户、人员、单据或财务明细，无法据此分析业务。可以查询演示库存、设备状态或生成简报。'
  }else if(intent==='report'){
    const scope=wh?.name||previous.warehouse||''
    const n=cutoff?number(cutoff[1]):previous.limit||10
    if(!Number.isInteger(n)||n<1||n>70)return {...result,text:'报告库存线可设为 1 至 70 的整数。'}
    const report=brief(scope,n)
    result.text=report.summary+report.status
    result.link=['查看图表与建议',to('report')]
    result.handoff={scope,limit:n}
  }else if(['input','clean'].includes(intent)){
    const k={report:'report',input:'extract',clean:'cleanse'}[intent], tool=actions.find(a=>a.key===k)
    result.text=tool.hint+'。进入工具后可以修改示例并复核结果。'
    result.link=['打开'+tool.label,to(k)]
    if(k==='extract'&&itemIds.size){
      result.handoff={source:question}
      result.text='点击打开领用说明，核对每种物料的数量。'
    }
  }else{
    result.text=intent==='help'?'你好，我是小明云助手。可以帮你查库存、看设备、核对领用明细和整理物料。':'暂时无法从演示数据回答这个问题。试试具体的物料、仓库、库存线或设备状态。'
  }
  return result
}
