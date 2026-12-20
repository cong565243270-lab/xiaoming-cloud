// 小样本中文意图分类。字和二元词组 TF-IDF + 多项逻辑回归。
// 仅用下列固定样本训练，用户输入只用于推断。所有数值查询由 engine.js 执行。
const corpus = {
  low:'库存不足|哪些物品需要补货|什么快用完了|库存预警|需要补充哪些东西|快没有了|哪些物料库存偏低|短缺的物资|补到安全库存|查一下缺货的|库存低于10的物料|不足十件的商品|库存告急|低库存|还缺多少|需要采购什么|给我补货建议|低于安全线|哪些存货不够|余量紧张',
  goods:'库存情况|物料清单|各仓库有什么|仓库里放了什么|还剩多少|看看库存|办公用品余量|物品数量|查存货|库存分布|多少种物料|在哪个仓库|仓库有多少东西|全部库存|哪个最多|仓库明细|列出所有商品|物料库存排行|库存有多少|剩余物资有哪些',
  device:'现在有几台设备|设备在运行吗|设备状态|机器开工情况|闲置设备|多少台空闲|设备台账|哪些设备可用|正在工作的是哪几台|运行率|哪个工作中心|有几台机器|开机率|运转情况|终端状态|哪些设备没在用',
  report:'给我一份经营报告|生成报告|智能报告|分析一下近期运营情况|写一份简报|经营分析|汇总经营数据|工作总结|日报|盘点报告|生成周报|运营概览|今天的情况怎么样',
  clean:'检查重复物料|整理数据|物料去重|规范名称|清洗数据|查重|合并重复项|数据整理|清理物料|统一写法',
  input:'提取领用信息|智能录入|领用物资|我要领用|录入一段文字|识别明细|帮我登记领料|申请领取|提取字段|识别物品和数量',
  empty:'客户有多少|销售情况|营业额|本月利润|采购金额|哪些供应商|本月有多少订单|销售排行|销售额|报价|应收账款|应付|财务数据|员工人数|订单进度|生产工单|收入|成本|销售趋势|组织人员',
  help:'你好|您好|你能做什么|你是谁|怎么用|帮助|有什么功能|使用说明|支持什么问题|介绍一下自己|你可以帮我什么'
}
const labels=Object.keys(corpus)
function grams(q){
  const text=q.toLowerCase().replace(/[^\u4e00-\u9fa5a-z]/g,'')
  return [...new Set([...text,...Array.from(text.slice(1),(_,i)=>text.slice(i,i+2))])]
}
const samples=Object.values(corpus).flatMap((s,y)=>s.split('|').map(q=>({y,tokens:grams(q)})))
const vocab=new Map()
for(const {tokens} of samples) for(const key of tokens){
  if(!vocab.has(key))vocab.set(key,{id:vocab.size,count:0})
  vocab.get(key).count++
}
function vector(tokens){
  const list=tokens.filter(k=>vocab.has(k)).map(k=>{
    const {id,count}=vocab.get(k)
    return [id,Math.log(1+samples.length/count)*(k.length===2?1.6:1)]
  })
  const norm=Math.hypot(...list.map(x=>x[1]))
  return list.map(([k,v])=>[k,v/norm])
}
const weights=labels.map(()=>new Float64Array(vocab.size))
function probabilities(x){
  const logits=weights.map(w=>Math.exp(x.reduce((s,[k,v])=>s+w[k]*v,0)))
  const sum=logits.reduce((a,b)=>a+b,0)
  return logits.map(z=>z/sum)
}
const train=samples.map(s=>({y:s.y,x:vector(s.tokens)}))
for(let pass=0;pass<38;pass++)for(const {x,y} of train){
  const prob=probabilities(x)
  weights.forEach((w,i)=>{
    const gradient=0.39*((y===i?1:0)-prob[i])
    for(const [k,v] of x)w[k]+=gradient*v
  })
}
export function classify(q){
  const tokens=grams(q), features=vector(tokens)
  const scores=probabilities(features)
  const best=Math.max(...scores)
  if(!features.length || best<0.29 || (!tokens.some(k=>k.length>1&&vocab.has(k)) && features.length<3))return 'other'
  return labels[scores.indexOf(best)]
}
