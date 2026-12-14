import { format, isValid, parseISO } from 'date-fns';
import i18n from '@/plugins/i18n';
import { getNationalityLabel } from '@/utils/nationality';

const { t } = i18n.global;

// Converts a snake_case key to camelCase, e.g. for i18n lookups ('date_of_birth' -> 'dateOfBirth').
export const snakeToCamelCase = (key) =>
  key
    .split('_')
    .map((word, index) =>
      index ? word.charAt(0).toUpperCase() + word.slice(1) : word
    )
    .join('');

// Formats a Date or an ISO date string as dd.MM.yyyy; anything unparsable is returned as a string.
export const formatDate = (value) => {
  const date = value instanceof Date ? value : parseISO(String(value));
  return isValid(date) ? format(date, 'dd.MM.yyyy') : String(value);
};

// Formats various value types for display in the table.
// `key` is the raw field name where callers have one (e.g. 'date_of_birth').
export const formatToTableValue = (value, key) => {
  if (value === null || value === undefined || value === '') {
    return '-';
  }
  if (value instanceof Date || key === 'date_of_birth') {
    return formatDate(value);
  }
  if (key === 'nationality') {
    return getNationalityLabel(value, i18n.global.locale.value) || '-';
  }
  if (typeof value === 'boolean') {
    return value ? t('yes') : t('no');
  }
  return value;
};
