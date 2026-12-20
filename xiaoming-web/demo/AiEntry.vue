<script setup>
import { RobotOutlined, FormOutlined, ClusterOutlined, BarChartOutlined, ArrowRightOutlined } from '@ant-design/icons-vue'
const tools=[
 ['extract','智能录入','从文字提取明细',FormOutlined],
 ['cleanse','数据整理','查重与名称规范',ClusterOutlined],
 ['report','智能报告','生成运营简报',BarChartOutlined]
]
</script>
<template>
  <section class="launch">
    <router-link class="main" to="/ai/chat">
      <span class="orb"><RobotOutlined/></span>
      <div><strong>小明云 AI 助手</strong><span>用一句话查库存、问设备</span></div>
      <b>开始提问 <ArrowRightOutlined/></b>
    </router-link>
    <div class="tools">
      <router-link v-for="[key,label,detail,icon] in tools" :key="key" :to="'/ai/'+key">
        <component :is="icon" class="ic"/><div><strong>{{label}}</strong><span>{{detail}}</span></div>
      </router-link>
    </div>
  </section>
</template>
<style scoped>
.launch{display:grid;grid-template-columns:minmax(340px,1.2fr) 2fr;gap:10px}
.launch a,.tools{display:flex;align-items:center}
.launch a{padding:17px 18px;gap:13px;color:var(--app-text);border-radius:12px;transition:.2s}
.launch .main{background:radial-gradient(ellipse at 90% -50%,#53cef8,transparent 70%),linear-gradient(110deg,#2651c9,#2569db 64%,#148ad4);color:white}
.main b{margin-left:auto;font-weight:500;white-space:nowrap;padding:6px 10px;background:#ffffff24;border-radius:7px}
.launch a:hover{box-shadow:0 3px 11px #176afa26;transform:translateY(-2px)}
.orb{display:grid;place-items:center;width:46px;height:46px;font-size:26px;border:1px solid #ffffff55;border-radius:15px;background:#ffffff20}
.launch strong{font-weight:600;display:block;font-size:16px;line-height:1.65}
.main strong{font-size:18px}
.launch div>span{font-size:12px;opacity:.88}
.tools{gap:10px}
.tools a{flex:1;background:var(--app-card);box-shadow:var(--app-shadow);height:100%;padding:12px;gap:9px}
.tools div>span{color:var(--app-text-2)}
.ic{font-size:21px;color:#1873ee;background:#3185f518;border-radius:10px;padding:10px}
.tools a:nth-child(2) .ic{color:#079e8a;background:#0bb79818}
.tools a:nth-child(3) .ic{color:#8050e4;background:#8150e418}
@container(max-width:930px){.launch{grid-template-columns:1fr}.launch a{justify-content:center}.tools{gap:8px}}
@container(max-width:570px){.tools a{flex-direction:column;text-align:center;padding:11px 2px;gap:4px}.tools div>span{display:none}.tools strong{font-size:14px}.launch .main{padding:14px 10px;gap:8px}.main strong{font-size:16px}.orb{width:36px;height:36px;font-size:21px}.main b{font-size:12px;padding:6px}}
</style>
