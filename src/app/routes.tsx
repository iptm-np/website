import { createBrowserRouter } from 'react-router';
import { Root } from './Root';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Training } from './pages/Training';
import { EventsWorkshops } from './pages/EventsWorkshops';
import { ProjectDetail } from './pages/ProjectDetail';
import { EventDetail } from './pages/EventDetail';
import { Contact } from './pages/Contact';
import { ContactCard } from './pages/ContactCard';
import { ConsultingService } from './pages/ConsultingService';
import { Portfolio } from './pages/Portfolio';
import { Team } from './pages/Team';
import { ResourcePersons } from './pages/ResourcePersons';
import { TeamMemberDetail } from './pages/TeamMemberDetail';
import { CompanyProfile } from './pages/CompanyProfile';
import { CompanySector } from './pages/CompanySector';
import { PortfolioItemDetail } from './pages/PortfolioItemDetail';
import { AdminLayout } from './pages/admin/Dashboard';
import { DashboardHome } from './pages/admin/DashboardHome';
import { PortfolioSection } from './pages/admin/PortfolioSection';
import { PortfolioForm } from './pages/admin/PortfolioForm';
import { TeamSection } from './pages/admin/TeamSection';
import { TeamForm } from './pages/admin/TeamForm';
import { ResourcePersonsSection } from './pages/admin/ResourcePersonsSection';
import { ResourcePersonForm } from './pages/admin/ResourcePersonForm';
import { ClientsManagement } from './pages/admin/Clients';
import { ClientForm } from './pages/admin/ClientForm';
import { SectorsManagement } from './pages/admin/Sectors';
import { SectorForm } from './pages/admin/SectorForm';
import { FaqsSection } from './pages/admin/FaqsSection';
import { FaqForm } from './pages/admin/FaqForm';
import { PrivacyPolicySection } from './pages/admin/PrivacyPolicySection';
import { HeroCarouselSection } from './pages/admin/HeroCarouselSection';
import { PageHeroesSection } from './pages/admin/PageHeroesSection';
import { ContactInfoSection } from './pages/admin/ContactInfoSection';
import { AdminLogin } from './components/AdminLogin';
import { NotFound } from './pages/NotFound';
import { Faq } from './pages/Faq'; 
import { ProtectedRoute } from './components/ProtectedRoute';
import { PrivacyPolicy } from './pages/PrivacyPolicy';
import { Gallery } from './pages/Gallery';
import { GalleryDetail } from './pages/GalleryDetail';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: 'about', Component: About },
      { path: 'company-sector', Component: CompanySector },
      { path: 'company-profile', Component: CompanyProfile },
      { path: 'team', Component: Team },
      { path: 'team/:slug', Component: TeamMemberDetail },
      { path: 'about/resource-persons', Component: ResourcePersons },
      { path: 'training', element: <Training trainingPage="all" /> },
      { path: 'training/all', element: <Training trainingPage="all" /> },
      { path: 'training/upcoming', element: <Training trainingPage="upcoming" /> },
      { path: 'training/ongoing', element: <Training trainingPage="ongoing" /> },
      { path: 'training/completed', element: <Training trainingPage="completed" /> },
      { path: 'training/international', element: <Training trainingPage="international" /> },
      { path: 'training/:slug', Component: EventDetail },
      { path: 'events-workshops', Component: EventsWorkshops },
      {
        path: 'events-workshops/:slug',
        element: <EventDetail backTo="/events-workshops" />,
      },
      { path: 'projects', Component: EventsWorkshops },
      { path: 'projects/:slug', Component: ProjectDetail },
      { path: 'portfolio', Component: Portfolio },
      { path: 'consulting', Component: ConsultingService },
      {
        path: 'consulting/:slug',
        element: <PortfolioItemDetail expectedType="consulting" backTo="/consulting" />,
      },
      { path: 'contact', Component: Contact },
      { path: 'contact-card/:slug', Component: ContactCard },
      { path: 'gallery', Component: Gallery },
      { path: 'gallery/:slug', Component: GalleryDetail },
      { path: 'faq', Component: Faq },
      { path: 'privacy-policy', Component: PrivacyPolicy },
      { path: '*', Component: NotFound },
    ],
  },
  {
    path: '/admin/login',
    Component: AdminLogin,
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, Component: DashboardHome },
      { path: 'portfolio', Component: PortfolioSection },
      { path: 'portfolio/add', Component: PortfolioForm },
      { path: 'portfolio/edit/:slug', Component: PortfolioForm },
      { path: 'team', Component: TeamSection },
      { path: 'team/add', Component: TeamForm },
      { path: 'team/edit/:slug', Component: TeamForm },
      { path: 'resource-persons', Component: ResourcePersonsSection },
      { path: 'resource-persons/add', Component: ResourcePersonForm },
      { path: 'resource-persons/edit/:id', Component: ResourcePersonForm },
      { path: 'clients', Component: ClientsManagement },
      { path: 'clients/add', Component: ClientForm },
      { path: 'clients/edit/:slug', Component: ClientForm },
      { path: 'sectors', Component: SectorsManagement },
      { path: 'sectors/add', Component: SectorForm },
      { path: 'sectors/edit/:slug', Component: SectorForm },
      { path: 'faqs', Component: FaqsSection },
      { path: 'faqs/add', Component: FaqForm },
      { path: 'faqs/edit/:slug', Component: FaqForm },
      { path: 'hero-carousel', Component: HeroCarouselSection },
      { path: 'page-heroes', Component: PageHeroesSection },
      { path: 'contact-info', Component: ContactInfoSection },
      { path: 'privacy-policy', Component: PrivacyPolicySection },
      { path: '*', Component: NotFound },
    ],
  },
]);
