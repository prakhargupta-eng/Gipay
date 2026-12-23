import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ContractorAppStackParamList } from '@navigation/contractor/ContractorAppStack';
import ContractorService from '@config/contractorService';
import { devDebugger } from '@utils/devDebugger';
import { formatLocalDateString, formatTime } from '@utils/dateUtils';
import { CalendarJob, JobStatus, CalendarSummary } from './types';

export const useCalendarViewModel = () => {
  const navigation = useNavigation<NativeStackNavigationProp<ContractorAppStackParamList>>();

  // Default to current date, month, and year dynamically
  const now = useMemo(() => new Date(), []);
  const todayDateStr = useMemo(() => {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, [now]);

  const [currentYear, setCurrentYear] = useState<number>(now.getFullYear());
  const [currentMonthIndex, setCurrentMonthIndex] = useState<number>(now.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(todayDateStr);

  const [jobs, setJobs] = useState<CalendarJob[]>([]);
  const [summary, setSummary] = useState<CalendarSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Normalizes backend API item to CalendarJob
  const normalizeJob = useCallback(
    (item: any): CalendarJob => {
      const id = String(
        item.id ||
        item._id ||
        item.shiftId ||
        item.jobId ||
        item.job?._id ||
        Math.random().toString()
      );
      const title =
        item.title ||
        item.jobTitle ||
        item.role ||
        item.shiftTitle ||
        item.job?.title ||
        item.job?.role ||
        'Security Guard';
      const company =
        item.company ||
        item.companyName ||
        item.organizationName ||
        item.clientName ||
        item.client?.companyName ||
        item.client?.name ||
        item.job?.client?.companyName ||
        item.job?.client?.name ||
        item.job?.company ||
        'Company';

      const rawStatus = (item.status || item.shiftStatus || item.jobStatus || '').toLowerCase();
      let status: JobStatus = 'Active';
      if (rawStatus === 'today' || item.isToday) {
        status = 'Today';
      } else if (rawStatus.includes('active') || rawStatus.includes('in_progress') || rawStatus.includes('ongoing')) {
        status = 'Active';
      } else if (rawStatus.includes('upcoming') || rawStatus.includes('booked') || rawStatus.includes('pending') || rawStatus.includes('scheduled')) {
        status = 'Upcoming';
      } else if (rawStatus.includes('cancel') || rawStatus.includes('rejected')) {
        status = 'Cancelled';
      } else if (rawStatus.includes('complete')) {
        status = 'Completed';
      } else if (item.status) {
        status = item.status.charAt(0).toUpperCase() + item.status.slice(1);
      }

      const parseDateStr = (d: any) => {
        if (!d) return '';
        if (typeof d === 'string' && d.includes('T')) return d.split('T')[0];
        if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
        try {
          const parsed = new Date(d);
          if (!isNaN(parsed.getTime())) {
            const y = parsed.getFullYear();
            const m = String(parsed.getMonth() + 1).padStart(2, '0');
            const day = String(parsed.getDate()).padStart(2, '0');
            return `${y}-${m}-${day}`;
          }
        } catch {}
        return String(d);
      };

      const startDate =
        parseDateStr(item.shiftDate || item.date || item.startDate || item.start || item.jobStartDate) ||
        todayDateStr;
      const endDate =
        parseDateStr(item.endDate || item.end || item.jobEndDate || item.shiftEndDate || item.shiftDate || item.date) ||
        startDate;

      let dateRangeDisplay = item.dateRangeDisplay;
      if (!dateRangeDisplay) {
        if (item.start && item.end) {
          const startFormatted = formatLocalDateString(item.start);
          const endFormatted = formatLocalDateString(item.end);
          dateRangeDisplay = `${startFormatted} - ${endFormatted}`;
        } else if (item.start) {
          dateRangeDisplay = formatLocalDateString(item.start);
        } else if (startDate && endDate) {
          dateRangeDisplay = `${formatLocalDateString(startDate)} - ${formatLocalDateString(endDate)}`;
        }
      }

      let timeRangeDisplay = item.timeRangeDisplay || item.shiftTime;
      if (!timeRangeDisplay) {
        if (item.startTime && item.endTime) {
          timeRangeDisplay = `${item.startTime} - ${item.endTime}`;
        } else if (item.start && item.end) {
          timeRangeDisplay = `${formatTime(item.start)} - ${formatTime(item.end)}`;
        } else {
          const sTime = item.startTime || item.shiftStartTime || item.jobStartTime;
          const eTime = item.endTime || item.shiftEndTime || item.jobEndTime;
          if (sTime && eTime) {
            timeRangeDisplay = `${sTime} - ${eTime}`;
          } else if (sTime) {
            timeRangeDisplay = sTime;
          } else {
            timeRangeDisplay = '09:00 AM - 05:00 PM';
          }
        }
      }

      return {
        id,
        title,
        company,
        status,
        startDate,
        endDate,
        dateRangeDisplay,
        timeRangeDisplay,
        start: item.start,
        end: item.end,
        startTime: item.startTime,
        endTime: item.endTime,
        shiftTime: item.shiftTime,
        jobId: item.jobId || item.job?._id || item.job?.id || item._id || id,
        location: item.location || item.address || item.city || item.job?.location,
        raw: item,
      };
    },
    [todayDateStr]
  );

  // Fetch jobs from GET /api/v1/contractor/jobs/calendar
  const fetchCalendarJobs = useCallback(
    async (year: number, monthIndex: number, dateFilter?: string | null, isRefresh = false) => {
      try {
        if (!isRefresh) setLoading(true);
        const queryParams = {
          view: 'month' as const,
          year,
          month: monthIndex + 1,
        };

        const res = await ContractorService.getJobsCalendar(queryParams);

        if (res?.success && res.data) {
          const dataObj = res.data?.results || res.data;
          let rawList: any[] = [];

          if (Array.isArray(dataObj?.shifts)) {
            rawList = dataObj.shifts;
          } else if (Array.isArray(dataObj?.jobs)) {
            rawList = dataObj.jobs;
          } else if (Array.isArray(dataObj?.data)) {
            rawList = dataObj.data;
          } else if (Array.isArray(dataObj)) {
            rawList = dataObj;
          }

          // If shifts array is empty, also collect all shifts from shiftsByDate map
          if (rawList.length === 0 && dataObj?.shiftsByDate && typeof dataObj.shiftsByDate === 'object') {
            Object.values(dataObj.shiftsByDate).forEach((dayShifts: any) => {
              if (Array.isArray(dayShifts)) {
                rawList.push(...dayShifts);
              }
            });
          }

          if (dataObj?.summary && isMountedRef.current) {
            setSummary(dataObj.summary);
          }

          const mappedJobs = rawList.map(normalizeJob);
          if (isMountedRef.current) {
            setJobs(mappedJobs);
          }
          return;
        }

        if (isMountedRef.current) {
          setJobs([]);
          setSummary(null);
        }
      } catch (error) {
        devDebugger.error('Error fetching contractor jobs calendar:', error);
        if (isMountedRef.current) {
          setJobs([]);
          setSummary(null);
        }
      } finally {
        if (isMountedRef.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [normalizeJob]
  );

  // Initial fetch on mount & month change
  useEffect(() => {
    fetchCalendarJobs(currentYear, currentMonthIndex, selectedDate);
  }, [currentYear, currentMonthIndex, fetchCalendarJobs]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchCalendarJobs(currentYear, currentMonthIndex, selectedDate, true);
  }, [currentYear, currentMonthIndex, selectedDate, fetchCalendarJobs]);

  // Month date range boundaries - filter strictly from real jobs
  const monthJobs = useMemo(() => {
    const monthStartStr = `${currentYear}-${String(currentMonthIndex + 1).padStart(2, '0')}-01`;
    const lastDay = new Date(currentYear, currentMonthIndex + 1, 0).getDate();
    const monthEndStr = `${currentYear}-${String(currentMonthIndex + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

    return jobs.filter(
      (j) => j.startDate <= monthEndStr && j.endDate >= monthStartStr
    );
  }, [jobs, currentYear, currentMonthIndex]);

  // Jobs filtered by selected date or all month jobs
  const displayedJobs = useMemo(() => {
    if (!selectedDate) {
      return monthJobs;
    }
    return monthJobs.filter(
      (j) => selectedDate >= j.startDate && selectedDate <= j.endDate
    );
  }, [selectedDate, monthJobs]);

  const handleMonthChange = useCallback((year: number, monthIndex: number) => {
    setCurrentYear(year);
    setCurrentMonthIndex(monthIndex);
    if (year === now.getFullYear() && monthIndex === now.getMonth()) {
      setSelectedDate(todayDateStr);
    } else {
      setSelectedDate(`${year}-${String(monthIndex + 1).padStart(2, '0')}-01`);
    }
  }, [now, todayDateStr]);

  const handleCardPress = useCallback(
    (job: CalendarJob) => {
      if (job.jobId) {
        navigation.navigate('MyJobDetails', { jobId: job.jobId });
      } else if (job.startDate) {
        setSelectedDate(job.startDate);
      }
    },
    [navigation]
  );

  const handleClearSelectedDate = useCallback(() => {
    setSelectedDate(null);
  }, []);

  const handleGoToToday = useCallback(() => {
    const today = new Date();
    const currentActualYear = today.getFullYear();
    const currentActualMonth = today.getMonth();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    const todayStr = `${y}-${m}-${d}`;

    setCurrentYear(currentActualYear);
    setCurrentMonthIndex(currentActualMonth);
    setSelectedDate(todayStr);
  }, []);

  const isTodaySelected = useMemo(() => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    const todayStr = `${y}-${m}-${d}`;

    return (
      currentYear === today.getFullYear() &&
      currentMonthIndex === today.getMonth() &&
      selectedDate === todayStr
    );
  }, [currentYear, currentMonthIndex, selectedDate]);

  return {
    navigation,
    currentYear,
    currentMonthIndex,
    selectedDate,
    setSelectedDate,
    jobs,
    summary,
    loading,
    refreshing,
    monthJobs,
    displayedJobs,
    isTodaySelected,
    onRefresh,
    handleMonthChange,
    handleCardPress,
    handleClearSelectedDate,
    handleGoToToday,
    fetchCalendarJobs,
  };
};

export default useCalendarViewModel;
