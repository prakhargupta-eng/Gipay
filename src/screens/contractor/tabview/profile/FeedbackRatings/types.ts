export type ContractorFeedbackTab = 'Received Rating' | 'Submitted Rating';

export interface PerformanceOverviewData {
  qualityOfWork: number;
  punctuality: number;
  communication: number;
  responsiveness: number;
}

export interface TotalReviewsGivenData {
  totalCount: number;
  averageRating: number;
  subtitle: string;
}

export interface ClientFeedbackSubRatings {
  workQuality: number;
  punctuality: number;
  communication: number;
}

export interface ClientFeedbackItem {
  id: string;
  name: string;
  timeAgo: string;
  date?: string;
  createdAt?: string;
  jobTitle?: string;
  avatarUrl?: string;
  rating: number;
  comment: string;
  ratings?: RatingCategoryItem[];
  subRatings: ClientFeedbackSubRatings;
  badgeStatus: 'would_hire_again' | 'maybe';
  workAgainStatus?: 'yes' | 'not_sure' | 'no';
}

export interface RatingCategoryItem {
  label: string;
  rating: number;
}

export interface ContractorSubmittedReviewItem {
  id: string;
  clientName: string;
  clientRole: string;
  jobTitle?: string;
  date: string;
  createdAt?: string;
  avatarUrl?: string;
  rating?: number;
  ratings: RatingCategoryItem[];
  reviewText: string;
  workAgainStatus: 'yes' | 'not_sure' | 'no';
  badgeStatus?: 'would_hire_again' | 'would_not_hire_again' | 'maybe';
}

