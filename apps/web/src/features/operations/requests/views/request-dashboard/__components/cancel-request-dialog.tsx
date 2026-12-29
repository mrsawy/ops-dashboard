import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
} from '@/shared/ui';
import { useCancelRequest, useIsCancelling } from '../../../hooks/use-cancel-request.hook';

interface CancelRequestDialogProps {
  id: string;
  customer: string;
}

/** The dialog closes on confirmation: the request already shows as cancelled behind it. */
export function CancelRequestDialog({ id, customer }: CancelRequestDialogProps) {
  const { mutate } = useCancelRequest();
  const isCancelling = useIsCancelling();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" disabled={isCancelling}>
          Cancel request
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel request {id}?</AlertDialogTitle>
          <AlertDialogDescription>
            The request of {customer} will be cancelled. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep request</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isCancelling}
            onClick={() => mutate(id)}
          >
            Yes, cancel it
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
