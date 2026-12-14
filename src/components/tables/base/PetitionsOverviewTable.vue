<template>
  <v-data-table
    role="table"
    :headers="headers"
    :items="petitions"
    item-selectable
    hover
    :no-data-text="$t('petitionsOverviewTable.noPetitions')"
  >
    <template #item="{ item }">
      <tr
        role="row"
        tabindex="0"
        style="cursor: pointer"
        :class="{ 'selected-row': selectedItem && selectedItem.id === item.id }"
        :aria-label="getAriaLabel(item)"
        @click="handleRowClick(item)"
        @keydown.enter.prevent
        @keydown.space.prevent
      >
        <td v-for="header in headers" :key="header.key" role="cell">
          <template v-if="header.key === 'exceptions'">
            <!--            <StatusIndicator-->
            <!--              class="d-flex align-center justify-center"-->
            <!--              :status="petitionHasException(item)"-->
            <!--              :tooltip="-->
            <!--                petitionHasException(item)-->
            <!--                  ? $t('petitionsOverviewTable.exceptions.true')-->
            <!--                  : $t('petitionsOverviewTable.exceptions.false')-->
            <!--              "-->
            <!--              tooltip-location="end"-->
            <!--              variant="text"-->
            <!--            />-->
            <span>
              {{ formatToTableValue(petitionHasException(item), header.key) }}
            </span>
          </template>
          <template v-else-if="header.key === 'employee_data'">
            <v-progress-circular v-if="item.loading" indeterminate size="16" />
            <span v-else-if="item.employee_data">
              {{ item.employee_data.last_name }}
            </span>
            <v-tooltip
              v-else-if="item.employee_data_error"
              :text="$t('petitionsOverviewTable.employeeDataError')"
              location="end"
            >
              <template #activator="{ props: tooltipProps }">
                <v-icon
                  v-bind="tooltipProps"
                  :icon="icons.mdiAlertCircleOutline"
                  color="error"
                  size="small"
                />
              </template>
            </v-tooltip>
            <span v-else>–</span>
          </template>
          <template v-else-if="header.key === 'status'">
            <PetitionStatusIcon :status="item.status" />
          </template>
          <template v-else>
            {{ formatToTableValue(item[header.key], header.key) }}
          </template>
        </td>
      </tr>
    </template>
  </v-data-table>
</template>

<script setup>
import PetitionStatusIcon from '@/components/ui/PetitionStatusIcon.vue';
import StatusIndicator from '@/components/ui/StatusIndicator.vue';
import Petition from '@/models/Petition';
import { formatToTableValue } from '@/utils/formatting';
import { mdiAlertCircleOutline } from '@mdi/js';

const icons = { mdiAlertCircleOutline };

const props = defineProps({
  headers: {
    type: Array,
    required: true,
  },
  petitions: {
    type: Array,
    required: true,
    validator: (arr, props) => arr.every((item) => item instanceof Petition),
  },
  selectedItem: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['row-click']);

// This function generates a comprehensive label for the screen reader
const getAriaLabel = (item) => {
  let label = '';
  props.headers.forEach((header) => {
    const value = item[header.key];
    if (value) {
      label += `${header.title}: ${value}, `;
    }
  });
  return label.trim();
};
function petitionHasException(petition) {
  return (
    petition.time_exce_course ||
    petition.duration_exce_course ||
    petition.time_exce_student ||
    petition.duration_exce_student
  );
}
const handleRowClick = (item) => {
  const isSelected = props.selectedItem && props.selectedItem.id === item.id;
  emit('row-click', isSelected ? null : item);
};
</script>

<style scoped>
.selected-row {
  background-color: #e0e0e0;
  font-weight: bold;
}
:deep(.v-data-table__th) {
  padding-left: 8px !important;
  padding-right: 8px !important;
}
:deep(.v-data-table__td) {
  padding-left: 8px !important;
  padding-right: 8px !important;
}
</style>
