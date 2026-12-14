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
import { ref, watch } from 'vue';
import ContentApiService from '@/services/contentApiService';
import EmployeeDataTable from '../tables/EmployeeDataTable.vue';
import PetitionTableWithActions from '../tables/PetitionTableWithActions.vue';
import EmployeeData from '@/models/EmployeeData';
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

const employeeData = ref(null);

const fetchEmployeeData = async (student_username) => {
  try {
    const response = await ContentApiService.get(
      `/employees/${student_username}`
    );
    if (props.petition?.student_username !== student_username) return;
    employeeData.value = new EmployeeData(response.data);
  } catch (error) {
    if (props.petition?.student_username !== student_username) return;
    employeeData.value = null;
    console.error('Error fetching employee data:', error);
  }
};
const handleRefresh = (payload) => {
  emit('refresh', payload);
};
watch(
  () => props.petition,
  (newPetition) => {
    if (!newPetition) {
      employeeData.value = null;
    } else if (newPetition.employee_data) {
      employeeData.value = newPetition.employee_data;
    } else {
      employeeData.value = null;
      fetchEmployeeData(newPetition.student_username);
    }
  },
  { immediate: true }
);
</script>
