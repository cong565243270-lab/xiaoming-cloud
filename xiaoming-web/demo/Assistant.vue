<script setup>
import {ref,computed,nextTick} from 'vue'
import {useRoute} from 'vue-router'
import {message} from 'ant-design-vue'
import {RobotOutlined,SendOutlined,FormOutlined,ClusterOutlined,BarChartOutlined,ArrowRightOutlined,CopyOutlined,DeleteOutlined,SafetyCertificateOutlined} from '@ant-design/icons-vue'
import {actions,questions,ask,clean,extract,stock,devices,brief,warehouses,prepareTool,takeTool} from './engine.js'
const icons=[RobotOutlined,FormOutlined,ClusterOutlined,BarChartOutlined]
const key=useRoute().path.split('/').pop()
const chat=key==='chat', entry=key==='extract', cleanse=key==='cleanse'
const prompt=ref(''), dialog=ref([]), messages=ref(null)
const current=computed(()=>dialog.value.at(-1))
async function send(q){
  q=q.trim()
  if(!q)return
  const answer=ask(q,current.value?.context)
  dialog.value.push({...answer,q})
  if(dialog.value.length>12)dialog.value.shift()
  prompt.value=''
  await nextTick()
  const box=messages.value
  box.scrollTop=box.lastElementChild.offsetTop
}
const samples=entry?['行政部领用 2 个文件夹、白板笔 3 支和键盘 1 个','领取订书机 9 台，鼠标 5 个，文件夹','领用 3 个鼠标，2 个无线鼠标，键盘两件']:
 ['无线鼠标\n鼠标\n无线 鼠标\n文件夹\n资料夹\n白板笔\n白板水笔\n便签','M0０1\n文件夹\nM-002\n白板笔\n笔记本\n记事本\n订书器']
const sample=ref(0),source=ref(samples[0]), draft=ref(null)
const lines=computed(()=>draft.value?.rows||[])
const groups=computed(()=>draft.value?.groups||[])
const verified=computed(()=>groups.value.filter(g=>g.item))
const invalid=r=>!Number.isInteger(r.take)||r.take<1||r.take>9999
function process(){
 if(!source.value.trim())return
 draft.value=entry?extract(source.value):{groups:clean(source.value)}
}
function rotate(){
 sample.value=(sample.value+1)%samples.length
 source.value=samples[sample.value];draft.value=null
}
const limit=ref(10),scope=ref(''),report=ref()
function generate(){report.value=brief(scope.value,limit.value)}
const preset=takeTool()
if(key==='report'&&preset?.limit){scope.value=preset.scope;limit.value=preset.limit;generate()}
if(entry&&preset?.source){source.value=preset.source;process()}
const reportText=computed(()=>report.value?['小明云 · 运营简报（演示）',report.value.summary,...report.value.low.map(r=>r.name+'建议补充 '+(report.value.limit-r.qty)+' '+r.unit),report.value.status].join('\n'):'')
async function copy(text){
 try{await navigator.clipboard.writeText(text);message.success('已复制到剪贴板')}
 catch{message.info('浏览器未开放剪贴板，可选中文字手动复制。')}
}
</script>
<template>
<section class="assistant" :class="{chat}">
  <nav aria-label="AI 工具">
    <router-link v-for="(a,i) in actions" :key="a.key" :to="'/ai/'+a.key" :class="{selected:key===a.key}"><component :is="icons[i]"/>{{a.label}}</router-link>
    <button v-if="chat&&dialog.length" class="reset" @click="dialog=[];prompt=''"><DeleteOutlined/> 清空</button>
  </nav>
  <template v-if="chat">
    <div ref="messages" class="conversation" aria-live="polite">
      <article v-if="!dialog.length" class="intro">
        <span class="bot"><RobotOutlined/></span>
        <h2>你好，我是小明云 AI 助手</h2>
        <p>直接提问，或从一个业务问题开始。</p>
        <div class="examples"><button v-for="(q,i) in questions" :key="q" @click="send(q)">
          <small>{{['库存预警','设备状态','仓库查询','运营分析'][i]}}</small>{{q}}<ArrowRightOutlined/>
        </button></div>
      </article>
      <article v-for="(a,i) in dialog" :key="i" class="turn">
        <div class="question">{{a.q}}</div>
        <div class="by"><RobotOutlined/> 小明云助手</div>
        <div class="reply">{{a.text}}</div>
        <div v-if="a.rows.length" class="sheet">
          <table><thead><tr><th v-for="h in a.headers" :key="h">{{h}}</th></tr></thead>
          <tbody><tr v-for="(r,j) in a.rows" :key="j"><td v-for="(v,k) in r" :key="k" :class="{accent:k===3&&a.context.intent==='low'}">{{v}}</td></tr></tbody></table>
        </div>
        <router-link v-if="a.link" @click="prepareTool(a.handoff)" :to="a.link[1]" class="visit">{{a.link[0]}} <ArrowRightOutlined/></router-link>
        <div v-if="i===dialog.length-1" class="follow"><button v-for="q in a.next" :key="q" @click="send(q)">{{q}}</button></div>
      </article>
    </div>
    <form class="compose" @submit.prevent="send(prompt)">
      <input v-model="prompt" maxlength="160" placeholder="输入问题，如“低于 15 的物料有哪些？”" aria-label="向小明云提问" autocomplete="off"/>
      <button class="primary" :disabled="!prompt.trim()" aria-label="发送问题"><SendOutlined/> <span>发送</span></button>
    </form>
  </template>
  <div v-else-if="entry||cleanse" class="workarea">
    <div class="inputs">
      <h2>{{entry?'一句话录入领用明细':'整理物料名称'}}</h2>
      <p>{{entry?'用逗号或换行分隔物料。仅识别示例物料，重复数量会合并。':'每行一个物料名称或编码。匹配标准名称，保留待确认项。'}}</p>
      <div class="toolbar"><b>{{entry?'领用说明':'原始名称'}}</b><button @click="rotate">换个示例</button></div>
      <textarea v-model="source" maxlength="1200" :aria-label="entry?'领用说明':'原始名称'" @input="draft=null" spellcheck="false"/>
      <button class="primary" :disabled="!source.trim()" @click="process">{{entry?'提取明细':'开始整理'}} <ArrowRightOutlined/></button>
      <p class="note">可用示例物料 · {{stock.map(s=>s.name).join('、')}}</p>
    </div>
    <div class="output">
      <div v-if="!draft" class="empty"><component :is="entry?FormOutlined:ClusterOutlined"/><h3>{{entry?'识别结果':'整理建议'}}</h3><p>{{entry?'提取后可修改数量，检查库存是否充足。':'自动归并同义名称，检查无法匹配的物料。'}}</p></div>
      <template v-else-if="entry">
        <h3>领用明细草稿 · {{lines.length}} 项</h3>
        <p>可直接修改数量。体验版不会创建单据或扣减库存。</p>
        <div class="sheet" v-if="lines.length"><table><thead><tr><th>物料</th><th>领用量</th><th>库存</th><th>核对结果</th></tr></thead>
          <tbody><tr v-for="r in lines" :key="r.id"><td>{{r.name}}</td><td><input type="number" min="1" max="9999" v-model.number="r.take" :aria-label="r.name+'领用量'"/> {{r.unit}}</td><td>{{r.qty}}</td>
            <td :class="invalid(r)||r.take>r.qty?'warn':'ok'">{{invalid(r)?'请核对数量':r.take>r.qty?'缺 '+(r.take-r.qty)+' '+r.unit:'可领用'}}</td></tr></tbody></table></div>
        <p v-for="(w,i) in draft.warnings" :key="i" class="warn">{{w}}</p>
        <button v-if="lines.length" :disabled="lines.some(invalid)" @click="copy(lines.map(r=>r.name+' '+r.take+' '+r.unit).join('\n'))"><CopyOutlined/> 复制已识别明细</button>
      </template>
      <template v-else>
        <h3>建议保留 {{verified.length}} 个标准名称</h3>
        <p>可合并 {{verified.reduce((s,g)=>s+g.raw.length-1,0)}} 条重复记录，另有 {{groups.length-verified.length}} 组待确认。</p>
        <div class="sheet"><table><thead><tr><th>原始写法</th><th>标准名称</th><th>处理建议</th></tr></thead>
        <tbody><tr v-for="(g,i) in groups" :key="i"><td>{{g.raw.join('、')}}</td><td>{{g.item?.name||'—'}}</td>
          <td :class="g.item?'ok':'warn'">{{!g.item?'人工确认':g.raw.length>1?'合并 '+g.raw.length+' 条':g.raw[0]===g.item.name?'保留':'规范名称'}}</td></tr></tbody></table></div>
        <button v-if="verified.length" @click="copy(verified.map(g=>g.item.name).join('\n'))"><CopyOutlined/> 复制标准名称</button>
      </template>
    </div>
  </div>
  <div v-else class="workarea">
    <div class="inputs">
      <h2>生成运营简报</h2><p>根据库存和设备台账生成当前快照。可更换仓库和库存线，比较补货建议。</p>
      <label>库存范围<select v-model="scope" @change="report=null"><option value="">全部仓库</option><option v-for="w in warehouses" :key="w.id">{{w.name}}</option></select></label>
      <label>库存线 · {{limit}}<input type="range" min="1" max="70" v-model.number="limit" @input="report=null"/></label>
      <p class="note">每种物料独立比较，低于库存线时建议补到该值。设备统计包含所有工作中心。</p>
      <button class="primary" @click="generate">生成简报 <ArrowRightOutlined/></button>
    </div>
    <div class="output">
      <div class="empty" v-if="!report"><BarChartOutlined/><h3>运营简报</h3><p>{{stock.length}} 种物料 · {{devices.length}} 台设备 · {{warehouses.length}} 个仓库</p></div>
      <template v-else>
        <div class="toolbar"><h3>运营简报 · {{report.scope||'全部仓库'}}</h3><button @click="copy(reportText)"><CopyOutlined/> 复制简报</button></div>
        <p>{{report.summary}}</p>
        <div class="bars"><div v-for="r in report.rows" :key="r.id"><span>{{r.name}}</span>
          <div class="track"><i :style="{width:100*r.qty/70+'%',background:r.qty<report.limit?'#e99b34':'#397ae9'}"></i></div>
          <span>{{r.qty}} {{r.unit}}</span><b :class="{warn:r.qty<report.limit}">{{r.qty<report.limit?'补 '+(report.limit-r.qty)+' '+r.unit:'充足'}}</b></div></div>
        <h3>设备运行情况</h3><p>{{report.status}}</p>
        <router-link to="/mes/equipment">查看设备台账 <ArrowRightOutlined/></router-link>
      </template>
    </div>
  </div>
  <footer><SafetyCertificateOutlined/> 浏览器本地处理 · {{chat?'轻量意图分类模型与规则查询':'仅使用示例数据'}} · 请勿输入真实业务信息</footer>
</section>
</template>
<style scoped src="./assistant.css"></style>
