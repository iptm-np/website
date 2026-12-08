import { useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Edit, Plus, Trash2, UserRound } from 'lucide-react';
import { useContent } from '../../contexts/ContentContext';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';
import { Input } from '../../components/ui/input';

export function ResourcePersonsSection() {
  const {
    resourcePersons,
    resourcePersonsLoading,
    resourcePersonsError,
    updateResourcePersonOrder,
    deleteResourcePerson,
  } = useContent();
  const navigate = useNavigate();
  const [orderDrafts, setOrderDrafts] = useState<Record<string, string>>({});
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [savingOrderId, setSavingOrderId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleSaveOrder = async (id: string, currentOrder: number) => {
    const draft = orderDrafts[id];
    const displayOrder = Number(draft);
    if (!draft?.trim() || !Number.isInteger(displayOrder) || displayOrder < 0) {
      toast.error('Display order must be a non-negative whole number.');
      return;
    }
    if (displayOrder === currentOrder) return;

    try {
      setSavingOrderId(id);
      await updateResourcePersonOrder(id, displayOrder);
      toast.success('Display order updated.');
    } catch (error) {
      console.error('Error updating resource person order:', error);
      toast.error('Could not update display order.');
    } finally {
      setSavingOrderId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTargetId) return;
    try {
      setDeleting(true);
      await deleteResourcePerson(deleteTargetId);
      toast.success('Resource person deleted successfully.');
      setDeleteTargetId(null);
    } catch (error) {
      console.error('Error deleting resource person:', error);
      toast.error('Could not delete resource person.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <CardTitle>Resource Persons ({resourcePersons.length})</CardTitle>
            <Button
              type="button"
              onClick={() => navigate('/admin/resource-persons/add')}
              className="bg-brand-600 text-white hover:bg-brand-700"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Resource Person
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {resourcePersonsLoading ? (
            <p className="py-10 text-center text-gray-500" role="status">
              Loading resource persons...
            </p>
          ) : resourcePersonsError ? (
            <p className="py-10 text-center text-red-600" role="alert">
              {resourcePersonsError}
            </p>
          ) : resourcePersons.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center text-sm text-gray-500">
              No resource persons yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b text-xs uppercase tracking-wide text-gray-500">
                    <th scope="col" className="px-3 py-3">Profile Photo</th>
                    <th scope="col" className="px-3 py-3">Full Name</th>
                    <th scope="col" className="px-3 py-3">Professional Title</th>
                    <th scope="col" className="px-3 py-3">Display Order</th>
                    <th scope="col" className="px-3 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {resourcePersons.map((person) => (
                    <tr key={person.id} className="border-b last:border-0">
                      <td className="px-3 py-3">
                        {person.photo ? (
                          <img
                            src={person.photo}
                            alt=""
                            className="h-14 w-14 rounded-md border object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-md bg-brand-50 text-brand-600">
                            <UserRound className="h-7 w-7" aria-hidden="true" />
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3 font-medium text-gray-900">
                        {person.name}
                      </td>
                      <td className="px-3 py-3 text-gray-600">
                        {person.professionalTitle}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min="0"
                            step="1"
                            aria-label={`Display order for ${person.name}`}
                            value={orderDrafts[person.id] ?? String(person.displayOrder)}
                            onChange={(event) =>
                              setOrderDrafts((drafts) => ({
                                ...drafts,
                                [person.id]: event.target.value,
                              }))
                            }
                            className="w-24"
                          />
                          {orderDrafts[person.id] !== undefined &&
                            Number(orderDrafts[person.id]) !== person.displayOrder && (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={savingOrderId === person.id}
                                onClick={() => handleSaveOrder(person.id, person.displayOrder)}
                              >
                                {savingOrderId === person.id ? 'Saving...' : 'Save'}
                              </Button>
                            )}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            aria-label={`Edit ${person.name}`}
                            onClick={() =>
                              navigate(`/admin/resource-persons/edit/${person.id}`)
                            }
                            className="hover:bg-brand-50 hover:text-brand-700"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            aria-label={`Delete ${person.name}`}
                            onClick={() => setDeleteTargetId(person.id)}
                            className="text-red-600 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={deleteTargetId !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTargetId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Resource Person</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">
            Are you sure you want to delete this resource person? This action cannot be undone.
          </p>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => setDeleteTargetId(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
