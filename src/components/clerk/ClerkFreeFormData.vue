<template>
  <v-card class="px-4 h-100">
    <v-card-title class="text-h6 px-4">
      {{ $t('freeFormData.title') }}
    </v-card-title>
    <v-card-text>
      <!-- Placeholder when no petition is selected -->
      <v-alert
        v-if="!petition"
        type="info"
        variant="tonal"
        density="comfortable"
      >
        {{ $t('editCard.noPetitionSelected') }}
      </v-alert>
      <PetitionTableWithActions
        v-if="petition"
        :petition="petition"
        :revision-disabled="revisionDisabled"
        @close="emit('close')"
        @refresh="handleRefresh"
      />
      <EmployeeDataTable
        v-if="petition && employeeData"
        :employee-data="employeeData"
      >
      </EmployeeDataTable>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { computed, watch } from 'vue';
import EmployeeDataTable from '../tables/EmployeeDataTable.vue';
import PetitionTableWithActions from '../tables/PetitionTableWithActions.vue';
import { loadEmployeeData } from '@/services/employeeDataLoader';
const props = defineProps({
  petition: {
    type: [Object, null],
    required: true,
  },
  revisionDisabled: {
    type: Boolean,
    default: false,
  },
});
const emit = defineEmits(['close', 'refresh']);

// Employee data lives on the petition itself, shared with the petitions table
const employeeData = computed(() => props.petition?.employee_data ?? null);

const handleRefresh = (payload) => {
  emit('refresh', payload);
};
watch(
  () => props.petition,
  (petition) => {
    if (petition) loadEmployeeData(petition);
  },
  { immediate: true }
);
</script>
