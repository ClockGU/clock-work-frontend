<template>
  <BaseDataDisplayTable
    :rows="tableRows"
    :table-title="$t('dataDisplayTable.petition.title')"
    :header-key="$t('dataDisplayTable.petition.headers.field')"
    :header-value="$t('dataDisplayTable.petition.headers.value')"
  >
    <template #top>
      <slot name="top"></slot>
    </template>
    <template #bottom>
      <slot name="bottom"></slot>
    </template>

    <template #value-cell="{ row }">
      <PetitionStatusIcon
        v-if="row.key === $t('petition.status')"
        :status="row.value"
        :tooltip-location="'right'"
      />
      <span v-else>{{ formatValue(row.value, row.key) }}</span>
    </template>
  </BaseDataDisplayTable>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { isStudent } from '@/utils/roleUtils';
import PetitionStatusIcon from '@/components/ui/PetitionStatusIcon.vue';
import BaseDataDisplayTable from '@/components/tables/base/DataDisplayTable.vue';
import Petition from '@/models/Petition';

const props = defineProps({
  petition: {
    type: Petition,
    required: true,
  },
});

const { t } = useI18n();

// Formats various value types for display in the table.
const formatValue = (value, key) => {
  if (value === null || value === undefined || value === '') {
    return '-';
  }
  if (typeof value === 'boolean') {
    return value ? t('yes') : t('no');
  }
  return value;
};

// Converts snake_case keys to TitleCase for display.
const formatKey = (key) => {
  return key
    .split('_')
    .map((word, index) =>
      index ? word.charAt(0).toUpperCase() + word.slice(1) : word
    )
    .join('');
};
/**
 * A computed property that transforms the petition object into
 * a flat array of rows suitable for rendering in the table.
 * This is the core data logic specific to petitions.
 */
const tableRows = computed(() => {
  const p = props.petition;
  if (!p) return [];

  const rows = [];
  const fieldOrder = [
    'supervisor_mail',
    'student_mail',
    'start_date',
    'end_date',
    'hours',
    'org_unit',
    'eos_number',
    'ba_degree',
    'status',
  ];
  // Process regular fields based on the defined order
  fieldOrder.forEach((key) => {
    if (key in p) {
      rows.push({
        key: t(`petition.${formatKey(key)}`),
        value: p[key],
      });
    }
  });

  rows.push(...exceptionRows(p));

  // don't show budget positions related data for student
  if (!isStudent.value) {
    // Process the nested budget_positions array
    if (p.budget_positions && Array.isArray(p.budget_positions)) {
      p.budget_positions.forEach((position, index) => {
        const bgColorClass =
          index % 2 ? 'bg-primary-lighten-3' : 'bg-primary-lighten-4';
        rows.push({
          key: `${t('petition.budgetPosition', 'Budget Position')} ${index + 1}`,
          value: position.budget_position,
          bgColorClass: bgColorClass,
        });
        rows.push({
          key: `${t('petition.budgetApprover', 'Budget Approver')} ${index + 1}`,
          value: position.budget_approver,
          bgColorClass: bgColorClass,
        });
        rows.push({
          key: `${t('petition.percentage', 'Percentage')} ${index + 1}`,
          value: position.percentage,
          bgColorClass: bgColorClass,
        });
        rows.push({
          key: `${t('petition.budgetPositionApproved', 'Budget Position Approved')} ${index + 1}`,
          value: position.budget_position_approved,
          bgColorClass: bgColorClass,
        });
      });
    }
  }
  return rows;
});

function exceptionRows(petition) {
  const timeExceFields = ['time_exce_name', 'time_exce_time'];
  const durationExceFields = [
    'duration_exce_name',
    'duration_exce_start',
    'duration_exce_end',
  ];
  let rows = [];

  // Handle time exception
  // Logic for time_exce and duration_exce
  if (petition.time_exce_course || petition.time_exce_student) {
    const reason = petition.time_exce_course
      ? 'time_exce_course'
      : 'time_exce_student';
    rows.push({
      key: t(`petition.timeExce.${formatKey(reason)}`),
      value: t(`petition.exceptionReasons.${formatKey(reason)}`),
      bgColorClass: 'bg-amber-lighten-3',
    });
    timeExceFields.forEach((key) => {
      rows.push({
        key: t(`petition.${formatKey(key)}`),
        value: petition[key],
        bgColorClass: 'bg-amber-lighten-3',
      });
    });
  }

  if (petition.duration_exce_course || petition.duration_exce_student) {
    const reason = petition.duration_exce_course
      ? 'duration_exce_course'
      : 'duration_exce_student';
    rows.push({
      key: t(`petition.durationExce.${formatKey(reason)}`),
      value: t(`petition.exceptionReasons.${formatKey(reason)}`),
      bgColorClass: 'bg-amber-lighten-3',
    });
    durationExceFields.forEach((key) => {
      rows.push({
        key: t(`petition.${formatKey(key)}`),
        value: petition[key],
        bgColorClass: 'bg-amber-lighten-3',
      });
    });
  }
  return rows;
}
</script>
<style scoped></style>
