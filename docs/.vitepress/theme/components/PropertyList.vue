<template>
  <ul ref="root" class="property-list">
    <li class="header">
      <div class="container">Owner</div>
      <div class="property">Property</div>
      <div class="types">Type(s)</div>
    </li>
    <li v-for="(props, container) in data[props.scope]">
      <div class="container">{{ container }}</div>
      <ul class="properties">
        <li v-for="prop in unique(props)" class="property">
          <div class="name">{{ prop['name'] }}</div>
          <div class="type">{{ prop['types'].join(', ') }}</div>
        </li>
      </ul>
    </li>
  </ul>
</template>

<script setup>
  import { onMounted, ref } from 'vue'

  const root = ref(null)
  let data = ref({})

  const props = defineProps({
    url: {type: String, required: true},
    scope: {type: String, required: true}
  })

  // The Neo4j export can list the same property (name and types) more than once
  // for a label; show each combination only once.
  const unique = (list) => {
    const seen = new Set()
    return list.filter(prop => {
      const key = prop['name'] + '|' + prop['types'].join(',')
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }

  onMounted(async () => {
    const element = root.value
    let changed = false
    data.value = await fetch(props.url).then(r => r.json())
  })
</script>
