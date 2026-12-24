<script setup>
import { computed } from 'vue'
import AxisDiagram from './diagrams/AxisDiagram.vue'
import CabeceoDiagram from './diagrams/CabeceoDiagram.vue'
import EmbraceDiagram from './diagrams/EmbraceDiagram.vue'
import FloorDiagram from './diagrams/FloorDiagram.vue'
import RondaDiagram from './diagrams/RondaDiagram.vue'
import TandaDiagram from './diagrams/TandaDiagram.vue'

const props = defineProps({
  diagram: { type: Object, required: true },
  mini: Boolean,
})

const kinds = {
  floor: FloorDiagram,
  embrace: EmbraceDiagram,
  axis: AxisDiagram,
  cabeceo: CabeceoDiagram,
  ronda: RondaDiagram,
  tanda: TandaDiagram,
}
const needsData = ['floor', 'embrace', 'axis']
const bind = computed(() => (needsData.includes(props.diagram.type) ? { data: props.diagram } : {}))
</script>

<template>
  <component :is="kinds[diagram.type]" v-bind="bind" :mini="mini" />
</template>
