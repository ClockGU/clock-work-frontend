<template>
  <BaseDataDisplay
    :rows="tableRows"
    :table-title="$t('dataDisplayTable.employeeData.title')"
    :header-key="$t('dataDisplayTable.employeeData.headers.field')"
    :header-value="$t('dataDisplayTable.employeeData.headers.value')"
  >
    <template #value-cell="{ row }">
      <div class="d-flex align-center">
        <span>{{ row.value }}</span>
        <v-btn
          class="ml-auto"
          variant="flat"
          :icon="mdiClipboardFileOutline"
          @click="copyToClipboard(row.value)"
        ></v-btn>
      </div>
    </template>
  </BaseDataDisplay>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { mdiClipboardFileOutline } from '@mdi/js';
// Import the new base component
import BaseDataDisplay from '@/components/tables/base/DataDisplayTable.vue';
import { formatToTableValue, snakeToCamelCase } from '@/utils/formatting';

const props = defineProps({
  employeeData: {
    type: Object,
    required: true,
  },
});

const { t } = useI18n();

// Display order of the EmployeeData fields
const FIELD_ORDER = [
  'first_name',
  'last_name',
  'form_of_address',
  'gender',
  'date_of_birth',
  'city_of_birth',
  'user_email',
  'telephone_number',
  'address',
  'postal_code',
  'city',
  'nationality',
  'single',
  'health_insurance',
  'iban',
];

async function copyToClipboard(value) {
  const type = 'text/plain';
  const blob = new Blob([value], { type });
  const data = [new ClipboardItem({ [type]: blob })];
  await navigator.clipboard.write(data);
}

/**
 * Transforms the employeeData object into a flat array of display rows.
 */
const tableRows = computed(() => {
  const d = props.employeeData;
  if (!d) return [];

  return FIELD_ORDER.filter((field) =>
    Object.prototype.hasOwnProperty.call(d, field)
  ).map((field) => ({
    field,
    key: t(`employeeData.${snakeToCamelCase(field)}`),
    value: formatToTableValue(d[field], field),
  }));
});
</script>
