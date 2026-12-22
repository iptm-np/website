import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useContent } from '../../contexts/ContentContext';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { ImageUpload } from '../../components/ui/imageupload';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';

type ResourcePersonFields = {
  name: string;
  professionalTitle: string;
  shortBio: string;
  photo: string;
};

const SHORT_BIO_MAX_LENGTH = 800;

const EMPTY_FIELDS: ResourcePersonFields = {
  name: '',
  professionalTitle: '',
  shortBio: '',
  photo: '',
};

export function ResourcePersonForm() {
  const {
    resourcePersons,
    resourcePersonsLoading,
    resourcePersonsError,
    addResourcePerson,
    updateResourcePerson,
  } = useContent();
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const [form, setForm] = useState<ResourcePersonFields>(EMPTY_FIELDS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const submitLock = useRef(false);

  useEffect(() => {
    if (!id) {
      if (editingId !== null) {
        setEditingId(null);
        setForm(EMPTY_FIELDS);
        setNotFound(false);
      }
      return;
    }

    if (resourcePersonsLoading || resourcePersonsError) return;

    const existing = resourcePersons.find((person) => person.id === id);
    if (!existing) {
      setNotFound(true);
      return;
    }

    setNotFound(false);
    if (editingId !== id) {
      setEditingId(id);
      setForm({
        name: existing.name,
        professionalTitle: existing.professionalTitle,
        shortBio: existing.shortBio,
        photo: existing.photo,
      });
    }
  }, [id, editingId, resourcePersons, resourcePersonsError, resourcePersonsLoading]);

  const goBack = () => navigate('/admin/resource-persons');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitLock.current || isSaving || isUploading) return;

    if (form.shortBio.length > SHORT_BIO_MAX_LENGTH) {
      toast.error(`Short biography cannot exceed ${SHORT_BIO_MAX_LENGTH} characters.`);
      return;
    }

    const values = {
      name: form.name.trim(),
      professionalTitle: form.professionalTitle.trim(),
      shortBio: form.shortBio.trim(),
      photo: form.photo.trim(),
    };

    if (!values.name || !values.professionalTitle || !values.shortBio) {
      toast.error('Please complete all required fields.');
      return;
    }

    try {
      submitLock.current = true;
      setIsSaving(true);
      if (id) {
        const existing = resourcePersons.find((person) => person.id === id);
        if (!existing) {
          toast.error('This resource person could not be found.');
          return;
        }
        await updateResourcePerson(id, {
          ...values,
          displayOrder: existing.displayOrder,
        });
        toast.success('Resource person updated successfully.');
      } else {
        const displayOrder =
          Math.max(0, ...resourcePersons.map((person) => person.displayOrder)) + 1;
        await addResourcePerson({ ...values, displayOrder });
        toast.success('Resource person added successfully.');
      }
      goBack();
    } catch (error) {
      console.error('Error saving resource person:', error);
      toast.error('Could not save resource person. Please try again.');
    } finally {
      submitLock.current = false;
      setIsSaving(false);
    }
  };

  if (resourcePersonsLoading) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-gray-500" role="status">
          Loading resource persons...
        </CardContent>
      </Card>
    );
  }

  if (resourcePersonsError) {
    return (
      <Card>
        <CardContent className="space-y-4 p-8 text-center">
          <p className="text-red-600" role="alert">{resourcePersonsError}</p>
          <Button type="button" variant="outline" onClick={goBack}>Back to Resource Persons</Button>
        </CardContent>
      </Card>
    );
  }

  if (id && notFound) {
    return (
      <Card>
        <CardContent className="space-y-4 p-8 text-center">
          <p className="text-gray-600">
            This resource person could not be found. They may have been deleted.
          </p>
          <Button type="button" variant="outline" onClick={goBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Resource Persons
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (id && editingId !== id) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-gray-500" role="status">
          Loading resource person...
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Button type="button" variant="ghost" onClick={goBack} disabled={isSaving || isUploading}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Resource Persons
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{id ? 'Edit Resource Person' : 'Add Resource Person'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="resource-person-name">Full Name *</Label>
              <Input
                id="resource-person-name"
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({ ...current, name: event.target.value }))
                }
                required
                maxLength={150}
                placeholder="Enter full name"
                disabled={isSaving}
              />
            </div>

            <div>
              <Label htmlFor="resource-person-title">Professional Title *</Label>
              <Input
                id="resource-person-title"
                value={form.professionalTitle}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    professionalTitle: event.target.value,
                  }))
                }
                required
                maxLength={150}
                placeholder="e.g. Civil Engineer"
                disabled={isSaving}
              />
            </div>

            <div>
              <Label htmlFor="resource-person-bio">Short Biography *</Label>
              <Textarea
                id="resource-person-bio"
                value={form.shortBio}
                onChange={(event) => {
                  const shortBio = event.target.value.slice(0, SHORT_BIO_MAX_LENGTH);
                  setForm((current) => ({ ...current, shortBio }));
                }}
                required
                maxLength={SHORT_BIO_MAX_LENGTH}
                rows={5}
                placeholder="Write a concise professional biography"
                disabled={isSaving}
                aria-describedby="resource-person-bio-counter"
              />
              <p
                id="resource-person-bio-counter"
                aria-live="polite"
                className={`mt-2 text-right text-sm ${
                  form.shortBio.length === SHORT_BIO_MAX_LENGTH
                    ? 'font-medium text-red-600'
                    : 'text-gray-500'
                }`}
              >
                {form.shortBio.length === SHORT_BIO_MAX_LENGTH
                  ? `${SHORT_BIO_MAX_LENGTH}/${SHORT_BIO_MAX_LENGTH} characters - limit reached`
                  : `${form.shortBio.length}/${SHORT_BIO_MAX_LENGTH} characters`}
              </p>
            </div>

            <div>
              <ImageUpload
                label="Profile Photo"
                folder="resource-persons"
                value={form.photo}
                disabled={isSaving}
                onUploadingChange={setIsUploading}
                onChange={(photo) =>
                  setForm((current) => ({ ...current, photo }))
                }
              />
              {form.photo && (
                <img
                  src={form.photo}
                  alt="Profile photo preview"
                  className="mt-3 h-28 w-28 rounded-md border object-cover"
                />
              )}
            </div>

            <div className="flex justify-end gap-3 border-t pt-5">
              <Button
                type="button"
                variant="outline"
                onClick={goBack}
                disabled={isSaving || isUploading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSaving || isUploading}
                className="bg-brand-600 text-white hover:bg-brand-700"
              >
                {isSaving ? 'Saving...' : id ? 'Save Changes' : 'Add Resource Person'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
