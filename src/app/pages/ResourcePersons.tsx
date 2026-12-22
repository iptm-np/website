import { UserRound } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { useContent } from '../contexts/ContentContext';

export function ResourcePersons() {
  const { resourcePersons, resourcePersonsLoading, resourcePersonsError } = useContent();

  return (
    <div>
      <section className="bg-brand-600 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="mb-4 text-4xl font-bold">Resource Persons</h1>
          <p className="max-w-3xl text-lg leading-relaxed text-brand-50">
            Meet the experienced professionals, industry specialists, trainers, and
            subject-matter experts associated with IPTM Nepal. Our resource persons
            bring practical knowledge and professional experience to support
            learning, institutional development, and capacity building.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {resourcePersonsLoading ? (
            <p className="py-12 text-center text-gray-500" role="status">
              Loading resource persons...
            </p>
          ) : resourcePersonsError ? (
            <p className="py-12 text-center text-red-600" role="alert">
              {resourcePersonsError} Please try again later.
            </p>
          ) : resourcePersons.length === 0 ? (
            <p className="py-12 text-center text-gray-500">
              No resource persons are available at this time.
            </p>
          ) : (
            <div className="grid grid-cols-1 items-start gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {resourcePersons.map((person) => (
                <Card
                  key={person.id}
                  className="overflow-hidden border-gray-200 shadow-sm transition-shadow hover:shadow-md"
                >
                  {person.photo ? (
                    <img
                      src={person.photo}
                      alt={person.name}
                      className="h-64 w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-64 w-full items-center justify-center bg-brand-50 text-brand-600">
                      <UserRound className="h-20 w-20" aria-hidden="true" />
                    </div>
                  )}
                  <CardContent className="p-6">
                    <h2 className="mb-1 text-xl font-semibold text-gray-900">
                      {person.name}
                    </h2>
                    <p className="mb-4 text-sm font-medium text-brand-600">
                      {person.professionalTitle}
                    </p>
                    {person.shortBio?.trim() && (
                      <p className="whitespace-pre-line text-sm leading-relaxed text-gray-600">
                        {person.shortBio}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
