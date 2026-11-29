export type PortfolioType = 'project' | 'training' | 'consulting';
export type PublicPortfolioType = PortfolioType;

export type PortfolioStatus =
  | 'upcoming'
  | 'ongoing'
  | 'completed';

export type PortfolioFilterType = PortfolioType | 'all';
export type PortfolioSortKey =
  | 'title'
  | 'fiscalYear'
  | 'client'
  | 'contractAmount'
  | 'createdAt';
export type PortfolioSortOrder = 'asc' | 'desc';

export interface PortfolioFiltersState {
  type?: PortfolioFilterType;
  sector?: string;
  client?: string;
  fiscalYear?: string;
  search?: string;
}

/** @deprecated Use PortfolioFiltersState instead */
export type PortfolioFilters = PortfolioFiltersState;

export interface PortfolioItem {
  id: string;
  type: PortfolioType;
  title: string;
  slug: string;
  shortDescription: string;
  overview?: string;
  fullDescription?: string;
  featuredImage: string;
  trainingCardImage?: string;
  useSameTrainingImage?: boolean;
  galleryImages?: string[];
  sector?: string;
  clientId?: string;
  partnerFirms?: string;
  fiscalYear?: string;
  status?: PortfolioStatus;
  location?: string;
  startDate?: string;
  endDate?: string;
  projectType?: string;
  contractAmount?: string;
  serviceType?: string;
  trainingType?: string;
  isInternationalTraining?: boolean;
  mode?: 'online' | 'physical';
  platform?: string;
  venue?: string;
  address?: string;
  registerLink?: string;
  featuredWork?: boolean;
  /** @deprecated Legacy flag; use featuredWork for manual homepage selection. */
  displayOnHome?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type PublicPortfolioItem = PortfolioItem;

export const defaultPortfolioFormData: PortfolioItem = {
  id: '',
  type: 'project',
  title: '',
  slug: '',
  shortDescription: '',
  overview: '',
  featuredImage: '',
  trainingCardImage: '',
  useSameTrainingImage: false,
  galleryImages: [],
  sector: '',
  clientId: '',
  fiscalYear: '',
  location: '',
  startDate: '',
  endDate: '',
  projectType: '',
  contractAmount: '',
  serviceType: '',
  trainingType: '',
  isInternationalTraining: false,
  mode: 'physical',
  featuredWork: false,
};
