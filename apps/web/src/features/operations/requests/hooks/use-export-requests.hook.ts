import { useApiMutation } from '@/shared/query';
import { toast } from '@/shared/ui';
import { exportRequests } from '../api/export-requests.action';

/** Downloads every request that matches the filter. Changes no data, so nothing is optimistic. */
export const useExportRequests = () =>
  useApiMutation({
    mutationFn: exportRequests,
    onSuccess: (file) => {
      const url = URL.createObjectURL(file);
      const link = Object.assign(document.createElement('a'), {
        href: url,
        download: `requests-${new Date().toISOString().slice(0, 10)}.csv`,
      });
      link.click();
      // The download reads the address after the click.
      setTimeout(() => URL.revokeObjectURL(url), 1_000);
    },
    onError: (error) => toast.error('The export failed', { description: error.message }),
  });
