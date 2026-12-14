import i18n from '@/plugins/i18n';

const { t } = i18n.global;
// Formats various value types for display in the table.
export const formatToTableValue = (value, key) => {
  if (value === null || value === undefined || value === '') {
    return '-';
  }
  if (typeof value === 'boolean') {
    return value ? t('yes') : t('no');
  }
  return value;
};
