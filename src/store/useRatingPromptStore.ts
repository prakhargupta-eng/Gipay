import { create } from 'zustand';

export interface RatingPromptTargetUser {
  userId?: string;
  name?: string;
  profileImage?: string;
  role?: string;
  hourlyRate?: number | string;
  [key: string]: any;
}

export interface PendingRatingPromptItem {
  orderId?: string;
  jobId: string;
  jobCode?: string;
  jobTitle: string;
  startDate?: string;
  endDate?: string;
  completedAt?: string;
  roleToRate?: 'client' | 'contractor' | string;
  targetUser?: RatingPromptTargetUser;
  hourlyRate?: number | string;
  [key: string]: any;
}

interface RatingPromptState {
  visible: boolean;
  prompt: PendingRatingPromptItem | null;
  showPrompt: (prompt: PendingRatingPromptItem) => void;
  hidePrompt: () => void;
}

export const useRatingPromptStore = create<RatingPromptState>((set) => ({
  visible: false,
  prompt: null,
  showPrompt: (prompt: PendingRatingPromptItem) => set({ visible: true, prompt }),
  hidePrompt: () => set({ visible: false, prompt: null }),
}));

export const extractJobTitleFromNotification = (item: any): string => {
  if (item?.jobTitle) return item.jobTitle;
  if (item?.data?.jobTitle) return item.data.jobTitle;

  const description =
    item?.description ||
    item?.body ||
    item?.message ||
    item?.data?.description ||
    item?.data?.body ||
    item?.data?.message ||
    '';

  // Match "Job Title" or “Job Title” inside description (e.g. Your work for "New job 1" has been marked as complete)
  const quoteMatch = description.match(/["“]([^"”]+)["”]/);
  if (quoteMatch && quoteMatch[1]) {
    return quoteMatch[1].trim();
  }

  // Fallback to pattern: for <job title> has been marked as complete
  const forMatch = description.match(/for\s+(.+?)\s+has been marked as complete/i);
  if (forMatch && forMatch[1]) {
    return forMatch[1].replace(/["“”]/g, '').trim();
  }

  if (item?.jobName) return item.jobName;
  if (item?.title && item.title !== 'Job Completed' && item.title !== 'Job completed') {
    return item.title;
  }

  return 'Job';
};

export const triggerRatingPromptFromNotification = (item: any) => {
  if (!item) return;

  const type = String(item.type || item.data?.type || '').toLowerCase();
  const title = String(item.title || item.data?.title || '').toLowerCase();

  // Explicitly ignore shift completion / clock out notifications
  if (
    type === 'contractor_clock_out' ||
    type === 'shift_completed' ||
    title.includes('shift') ||
    title.includes('clock out')
  ) {
    return;
  }

  // Ensure it is a job completed notification
  const isJobCompleted =
    type === 'job_completed' ||
    title.includes('job completed') ||
    item.description?.includes('has been marked as complete') ||
    item.data?.description?.includes('has been marked as complete');

  if (!isJobCompleted) return;

  // Prioritize job data ID
  const jobId =
    item.dataId ||
    item.jobId ||
    item.data?.dataId ||
    item.data?.jobId ||
    item.orderId ||
    item.data?.orderId;

  if (!jobId) return;

  const jobTitle = extractJobTitleFromNotification(item);

  // Parse sender (could be object, string ID, or stringified JSON from push payload)
  let sender = item.senderId || item.data?.senderId || item.sender;
  if (typeof sender === 'string' && sender.trim().startsWith('{')) {
    try {
      sender = JSON.parse(sender);
    } catch {
      // Keep as string if parsing fails
    }
  }

  const targetUserId = typeof sender === 'object' ? sender?._id || sender?.id || sender?.userId : sender;
  const targetUserName =
    item.senderName ||
    item.data?.senderName ||
    (typeof sender === 'object'
      ? sender?.fullName || sender?.name || (sender?.email ? sender.email.split('@')[0] : undefined)
      : undefined) ||
    'Client';

  const targetUserProfileImage =
    typeof sender === 'object'
      ? sender?.profileImageUrl || sender?.profileImage
      : item.senderAvatar || item.data?.senderAvatar;

  useRatingPromptStore.getState().showPrompt({
    jobId: String(jobId),
    orderId: item.orderId || item.data?.orderId || String(jobId),
    jobTitle,
    roleToRate: 'client',
    targetUser: {
      userId: targetUserId ? String(targetUserId) : undefined,
      name: targetUserName,
      profileImage: targetUserProfileImage,
      role: 'client',
    },
  });
};
