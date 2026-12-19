<!-- Modified for Xiaoming Cloud by 丛小明. -->
<template>
  <img src="/xiaoming.svg" :width="size" :height="size" alt="" aria-hidden="true" />
</template>

<script setup>
defineProps({ size: { type: Number, default: 32 } })
</script>
