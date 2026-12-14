import ContentApiService from '@/services/contentApiService';
import EmployeeData from '@/models/EmployeeData';

const pendingRequests = new Map();

/**
 * Loads the employee data of a petition's student and stores it on the petition
 * (`employee_data`), maintaining `loading` and `employee_data_error`.
 *
 * - Already loaded: resolves immediately, no request.
 * - Already in flight: returns the running request instead of sending a second one.
 * - Never rejects; failures set `employee_data_error`.
 */
export function loadEmployeeData(petition) {
  if (petition.employee_data) return Promise.resolve();

  const key = petition.id;
  const pending = pendingRequests.get(key);
  if (pending) return pending;

  const request = (async () => {
    petition.loading = true;
    petition.employee_data_error = false;
    try {
      const resp = await ContentApiService.get(
        `/employees/${petition.student_username}`
      );
      petition.employee_data = new EmployeeData(resp.data);
    } catch (error) {
      petition.employee_data_error = true;
      console.error(
        `Error loading employee data for petition ${petition.id}:`,
        error
      );
    } finally {
      petition.loading = false;
      pendingRequests.delete(key);
    }
  })();

  pendingRequests.set(key, request);
  return request;
}
