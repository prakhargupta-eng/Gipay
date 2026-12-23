export type ClientFeedbackTab = 'Received Rating' | 'Submitted Rating';

export interface TotalReviewsReceivedData {
  totalCount: number;
  averageRating: number;
  subtitle: string;
}

export interface PerformanceOverviewItem {
  name: string;
  score: number;
  icon?: string;
  count?: number;
}

export interface PerformanceOverviewData {
  title?: string;
  items?: PerformanceOverviewItem[];
  qualityOfWork: number;
  punctuality: number;
  communication: number;
  responsiveness: number;
}

export interface RatingCategoryItem {
  label: string;
  rating: number;
}

export interface ContractorReceivedReviewItem {
  id: string;
  contractorName: string;
  contractorRole: string;
  date: string;
  createdAt?: string;
  rating: number;
  avatarUrl?: string;
  categories: RatingCategoryItem[];
  reviewText: string;
  badgeStatus: 'would_hire_again' | 'maybe' | 'no';
  reviewTitle?: string;
  jobId?: string;
  jobTitle?: string;
}

export interface ClientSubmittedSubRatings {
  workQuality: number;
  punctuality: number;
  communication: number;
}

export interface ClientSubmittedReviewItem {
  id: string;
  contractorName: string;
  contractorRole?: string;
  timeAgo: string;
  date: string;
  createdAt?: string;
  avatarUrl?: string;
  rating?: number;
  comment: string;
  ratings?: RatingCategoryItem[];
  subRatings: ClientSubmittedSubRatings;
  workAgainStatus: 'yes' | 'not_sure' | 'no';
  jobId?: string;
  jobTitle?: string;
}
