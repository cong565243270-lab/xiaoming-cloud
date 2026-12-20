import test from 'node:test'
import assert from 'node:assert/strict'
import { ask, brief, clean, extract, prepareTool, takeTool, stock } from './engine.js'
import { classify } from './intent.js'

test('本地意图分类',()=>{
  assert.equal(classify('哪些物料快用完了'),'low')
  assert.equal(classify('设备运行情况'),'device')
  assert.equal(classify('帮我整理数据'),'clean')
  assert.equal(classify('查看物料清单'),'goods')
})
test('库存查询与连续追问',()=>{
  const a=ask('哪些物料需要补货？')
  assert.deepEqual(a.rows.map(r=>r[3]),['4 台','2 个'])
  const b=ask('改成 20 呢？',a.context)
  assert.equal(b.rows.length,3)
  const c=ask('只看备用物资库',b.context)
  assert.equal(c.rows.length,1)
  assert.equal(c.rows[0][3],'8 个')
  assert.deepEqual(ask('生成运营简报',c.context).handoff,{scope:'备用物资库',limit:20})
  assert.equal(ask('订书机需要补多少').rows[0][3],'4 台')
  assert.equal(ask('库存大于12').rows.length,3)
  assert.equal(ask('库存不低于12').rows.length,4)
  assert.equal(ask('库存最少的三种物料').rows[0][0],'订书机')
  assert.equal(ask('哪些设备空闲').rows.length,1)
  assert.equal(ask('设备正在运行的有哪些').rows.length,2)
})
test('无法查询的业务不臆造结果',()=>{
  for(const q of ['本月订单','客户情况','鼠标销量','今天天气如何','库存线-20'])assert.equal(ask(q).rows.length,0)
})
test('同物料合并，缺失数量、负数及异常单位需复核',()=>{
  const {rows,warnings}=extract('领用两个鼠标，3个无线鼠标，键盘，文件夹-4个，白板笔3盒')
  assert.equal(rows[0].take,5)
  assert.equal(warnings.length,3)
  assert.equal(clean('资料夹，文件夹，M001，未识别示例').length,2)
  assert.equal(brief('',10).low.length,2)
  assert.equal(stock[3].qty,12)
  prepareTool({source:'文件夹'})
  assert.equal(takeTool().source,'文件夹')
  assert.equal(takeTool(),null)
})
