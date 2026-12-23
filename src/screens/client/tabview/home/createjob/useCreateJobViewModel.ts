// src/screens/client/tabview/home/createjob/useCreateJobViewModel.ts

import { useState, useRef, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import strings from '@constants/strings';
import JobService from '@config/jobService';
import { Toast } from '@utils/ToastManager';
import { parseTimeString, getCurrentTimeZone, getLocalDateTime } from '@utils/dateUtils';
import { sanitizeDecimalInput } from '@utils/validation';
import { pickMultipleDocuments, types } from '@utils/documentPicker';
import { getPresignedUrl, uploadToS3, isUploadAborted } from '@utils/awsUploadHelper';
import { useSystemStore } from '@store/useSystemStore';
import { devDebugger } from '@utils/devDebugger';

/**
 * Toggle job date & duration rules:
 * - true:  Default date = Today, default & minimum job duration = 10 minutes
 * - false: Default date = Tomorrow, default & minimum job duration = 1 hour
 */
export const ALLOW_TODAY_10MIN_JOB = false;

export const getMinJobDate = () => {
  const d = new Date();
  if (!ALLOW_TODAY_10MIN_JOB) {
    d.setDate(d.getDate() + 1);
  }
  return d;
};

const JOB_DURATION_MS = (ALLOW_TODAY_10MIN_JOB ? 10 : 60) * 60 * 1000;

export const useCreateJobViewModel = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { settings, fetchSettings } = useSystemStore();
  const isEdit = route.params?.isEdit || false;

  const parseLocalDate = (dateStr: string) => {
    if (!dateStr) return new Date();
    if (dateStr.includes('T')) {
      return new Date(dateStr);
    }
    const parts = dateStr.includes('-') ? dateStr.split('-') : dateStr.split('/');
    if (parts.length === 3) {
      const p0 = parseInt(parts[0], 10);
      const p1 = parseInt(parts[1], 10);
      const p2 = parseInt(parts[2], 10);
      if (p0 > 1000) {
        return new Date(p0, p1 - 1, p2);
      } else if (p2 > 1000) {
        return new Date(p2, p1 - 1, p0);
      }
    }
    return new Date(dateStr);
  };

  const getTomorrow = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  // Form State
  const [jobTitle, setJobTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [contractors, setContractors] = useState('');
  const [certification, setCertification] = useState<string[]>([]);
  const [payRate, setPayRate] = useState('');
  const [certificationOptions, setCertificationOptions] = useState<any[]>([]);

  // UI & Logic State
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [documents, setDocuments] = useState<any[]>([]);
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const uploadAbortControllerRef = useRef<AbortController | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditable, setIsEditable] = useState(true);
  const [isLoadingJobDetails, setIsLoadingJobDetails] = useState(false);

  // Date/Time State
  const [startDate, setStartDate] = useState(() => getMinJobDate());
  const [endDate, setEndDate] = useState(() => getMinJobDate());
  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(() => new Date(Date.now() + JOB_DURATION_MS));

  // Picker Visibility
  const [openStart, setOpenStart] = useState(false);
  const [openEnd, setOpenEnd] = useState(false);
  const [openStartTime, setOpenStartTime] = useState(false);
  const [openEndTime, setOpenEndTime] = useState(false);

  // Discard Confirmation Popup State
  const [showDiscardPopup, setShowDiscardPopup] = useState(false);
  const [pendingNavigationAction, setPendingNavigationAction] = useState<any>(null);
  const isLeavingRef = useRef(false);

  // ─── Recurring Jobs State ─────────────────────────────────
  const [isRecurring, setIsRecurring] = useState(false);
  const [nDays, setNDays] = useState('');

  const maxRecurringDays =
    settings?.maxNDays ??
    settings?.recurringJobMaxDays ??
    settings?.recurringMaxDays ??
    settings?.maxRecurringDays ??
    30;

  const minRecurringDays =
    settings?.minNDays ??
    1;

  const toggleRecurring = () => {
    if (isEdit) return; // Not editable in edit mode
    setIsRecurring(prev => {
      const next = !prev;
      if (next) {
        setNDays(String(minRecurringDays));
        setErrors(p => {
          const updated = { ...p };
          delete updated.nDays;
          return updated;
        });
      } else {
        setNDays('');
        setErrors(p => {
          const updated = { ...p };
          delete updated.nDays;
          return updated;
        });
      }
      return next;
    });
  };

  const handleSetNDays = (val: string) => {
    if (isEdit) return;
    const cleaned = val.replace(/[^0-9]/g, '');
    if (!cleaned) {
      setNDays('');
      setErrors(p => ({ ...p, nDays: strings.validation.recurringDaysRequired }));
      return;
    }
    if (cleaned === '0') {
      setNDays('0');
      setErrors(p => ({ ...p, nDays: strings.validation.recurringDaysZero }));
      return;
    }
    const normalized = cleaned.replace(/^0+/, '');
    if (!normalized) {
      setNDays('0');
      setErrors(p => ({ ...p, nDays: strings.validation.recurringDaysZero }));
      return;
    }
    const parsed = parseInt(normalized, 10);
    if (parsed < minRecurringDays) {
      setNDays(normalized);
      setErrors(p => ({ ...p, nDays: strings.validation.recurringDaysMin(minRecurringDays) }));
      return;
    }
    if (parsed > maxRecurringDays) {
      setNDays(normalized);
      setErrors(p => ({ ...p, nDays: strings.validation.recurringDaysMax(maxRecurringDays) }));
      return;
    }
    setNDays(normalized);
    setErrors(p => ({ ...p, nDays: '' }));
  };

  // Sync draft or location params
  useEffect(() => {
    if (route.params?.selectedLocation) {
      setLocation(route.params.selectedLocation);
      setCoordinates({
        lat: route.params.latitude,
        lng: route.params.longitude,
      });
      setErrors(p => ({ ...p, location: '' }));
    }

    const initialData = route.params?.draftData || route.params?.jobData;
    if (initialData) {
      const draft = initialData;
      setJobTitle(draft.jobTitle || draft.title || '');
      setDescription(draft.description || '');
      setLocation(draft.location || '');
      setContractors(String(draft.contractorsRequired || ''));

      if (draft.requiredCertifications && Array.isArray(draft.requiredCertifications)) {
        const certIds = draft.requiredCertifications.map((c: any) => c._id || c.id || c);
        setCertification(certIds);
      } else {
        setCertification([]);
      }

      setPayRate(String(draft.hourlyRate || ''));

      if (draft.startDate) setStartDate(parseLocalDate(draft.startDate));
      if (draft.endDate) setEndDate(parseLocalDate(draft.endDate));

      if (draft.startTime) {
        const time = parseTimeString(draft.startTime);
        if (time) setStartTime(time);
      }
      if (draft.endTime) {
        const time = parseTimeString(draft.endTime);
        if (time) setEndTime(time);
      }

      if (draft.latitude && draft.longitude) {
        setCoordinates({ lat: draft.latitude, lng: draft.longitude });
      }

      if (draft.postOrderDocuments && Array.isArray(draft.postOrderDocuments)) {
        const mappedDocs = draft.postOrderDocuments.map((d: any) => {
          if (typeof d === 'string') {
            const rawFileName = d.split('/').pop()?.split('?')[0] || 'document';
            const ext = rawFileName.split('.').pop()?.toLowerCase();
            let mimeType = 'application/octet-stream';
            if (ext === 'pdf') {
              mimeType = 'application/pdf';
            } else if (ext === 'doc' || ext === 'docx') {
              mimeType = 'application/msword';
            }

            return {
              name: rawFileName,
              fileName: rawFileName,
              s3Url: d,
              url: d,
              uri: d,
              type: mimeType,
              size: 0,
            };
          }
          const rawUrl = d.fileUrl || d.s3Url || d.url || d.uri || '';
          const rawFileName = d.fileName || d.name || (typeof rawUrl === 'string' ? rawUrl.split('/').pop()?.split('?')[0] : '') || 'document';
          return {
            name: rawFileName,
            fileName: rawFileName,
            s3Url: rawUrl || d.s3Url,
            url: rawUrl || d.url,
            uri: d.uri || rawUrl,
            type: d.fileType ? `application/${d.fileType}` : 'application/pdf',
            size: d.fileSize || 0,
          };
        });
        setDocuments(mappedDocs);
      }

      if (draft.isRecurring !== undefined || draft.isRecurringOccurrence !== undefined) {
        const recurring = Boolean(draft.isRecurring || draft.isRecurringOccurrence);
        setIsRecurring(recurring);
        if (recurring) {
          const rawDays = draft.nDays ?? draft.recurrence?.nDays ?? draft.interval;
          setNDays(rawDays !== undefined && rawDays !== null && Number(rawDays) > 0 ? String(rawDays) : '1');
        }
      }
    }
  }, [route.params?.selectedLocation, route.params?.latitude, route.params?.longitude, route.params?.draftData, route.params?.jobData]);

  const fetchCertificates = async () => {
    try {
      const response = await JobService.getCertificates();
      if (response.success && response.data) {
        const mapped = response.data.map((item: any) => ({
          label: item.name,
          value: item.id || item._id,
        }));
        setCertificationOptions(mapped);
      }
    } catch (error) {
      devDebugger.error('Error fetching certificates:', error);
    }
  };

  useEffect(() => {
    fetchCertificates();
    fetchSettings();
  }, []);

  // Fetch job details in Edit mode
  useEffect(() => {
    const fetchLatestJobDetails = async () => {
      const jobId =
        route.params?.draftData?._id ||
        route.params?.draftData?.id ||
        route.params?.jobData?._id ||
        route.params?.jobData?.id;
      if (isEdit && jobId) {
        try {
          setIsLoadingJobDetails(true);
          const response = await JobService.getJobDetails(jobId);
          if (response.success && response.data) {
            const job = response.data;

            setJobTitle(job.jobTitle || job.title || '');
            setDescription(job.description || '');
            setLocation(job.location || '');
            setContractors(String(job.contractorsRequired || ''));

            if (job.requiredCertifications && Array.isArray(job.requiredCertifications)) {
              const certIds = job.requiredCertifications.map((c: any) => c._id || c.id || c);
              setCertification(certIds);
            }

            setPayRate(String(job.hourlyRate || ''));

            if (job.startDate) setStartDate(parseLocalDate(job.startDate));
            if (job.endDate) setEndDate(parseLocalDate(job.endDate));

            if (job.startTime) {
              const time = parseTimeString(job.startTime);
              if (time) setStartTime(time);
            }
            if (job.endTime) {
              const time = parseTimeString(job.endTime);
              if (time) setEndTime(time);
            }

            if (job.latitude && job.longitude) {
              setCoordinates({ lat: job.latitude, lng: job.longitude });
            }

            if (job.postOrderDocuments && Array.isArray(job.postOrderDocuments)) {
              const mappedDocs = job.postOrderDocuments.map((d: any) => {
                if (typeof d === 'string') {
                  const rawFileName = d.split('/').pop()?.split('?')[0] || 'document';
                  const ext = rawFileName.split('.').pop()?.toLowerCase();
                  let mimeType = 'application/octet-stream';
                  if (ext === 'pdf') {
                    mimeType = 'application/pdf';
                  } else if (ext === 'doc' || ext === 'docx') {
                    mimeType = 'application/msword';
                  }

                  return {
                    name: rawFileName,
                    s3Url: d,
                    type: mimeType,
                    size: 0,
                  };
                }
                return {
                  name: d.fileName || 'document',
                  s3Url: d.fileUrl || d,
                  type: d.fileType ? `application/${d.fileType}` : 'application/pdf',
                  size: d.fileSize || 0,
                };
              });
              setDocuments(mappedDocs);
            }

            if (job.isEditable !== undefined) {
              setIsEditable(!!job.isEditable);
            }

            if (job.isRecurring !== undefined || job.isRecurringOccurrence !== undefined) {
              const recurring = Boolean(job.isRecurring || job.isRecurringOccurrence);
              setIsRecurring(recurring);
              if (recurring) {
                const rawDays = job.nDays ?? job.recurrence?.nDays ?? job.interval;
                setNDays(rawDays !== undefined && rawDays !== null && Number(rawDays) > 0 ? String(rawDays) : '1');
              }
            }
          }
        } catch (error) {
          devDebugger.error('Error fetching latest job details:', error);
        } finally {
          setIsLoadingJobDetails(false);
        }
      }
    };

    fetchLatestJobDetails();
  }, [isEdit, route.params?.draftData, route.params?.jobData]);

  // Clean up upload abort controller
  useEffect(() => {
    return () => {
      uploadAbortControllerRef.current?.abort();
      uploadAbortControllerRef.current = null;
    };
  }, []);

  // Back handling & Discard Confirmation
  const handleBack = () => navigation.goBack();

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e: any) => {
      if (isSubmitting || isLeavingRef.current || e.data.action.type !== 'GO_BACK') {
        return;
      }

      if (!jobTitle.trim() && !description.trim() && !location.trim()) {
        return;
      }

      e.preventDefault();
      setPendingNavigationAction(e.data.action);
      setShowDiscardPopup(true);
    });

    return unsubscribe;
  }, [navigation, jobTitle, description, location, isSubmitting]);

  const confirmDiscard = () => {
    setShowDiscardPopup(false);
    if (pendingNavigationAction) {
      isLeavingRef.current = true;
      navigation.dispatch(pendingNavigationAction);
    }
  };

  const cancelDiscard = () => {
    setShowDiscardPopup(false);
    setPendingNavigationAction(null);
  };

  // Document Upload
  const handlePickDocument = async () => {
    if (documents.length >= 3) {
      Toast.show({ type: 'error', text2: strings.client.createJob.maxDocumentsAllowed });
      return;
    }

    try {
      setErrors(prev => ({ ...prev, document: '' }));

      let minSize = 1 * 1024 * 1024;
      if (settings?.minDocumentSize) {
        if (settings.minDocumentSizeUnit === 'KB') {
          minSize = settings.minDocumentSize * 1024;
        } else {
          minSize = settings.minDocumentSize * 1024 * 1024;
        }
      }

      let maxSize = 5 * 1024 * 1024;
      if (settings?.maxDocumentSize) {
        if (settings.maxDocumentSizeUnit === 'MB') {
          maxSize = settings.maxDocumentSize * 1024 * 1024;
        } else {
          maxSize = settings.maxDocumentSize * 1024;
        }
      }

      const pickedDocs = await pickMultipleDocuments({
        minSize,
        maxSize,
        allowedTypes: [types.pdf, types.doc, types.docx]
      });

      if (pickedDocs.length > 0) {
        const currentCount = documents.length;
        const availableSlots = 3 - currentCount;
        const docsToUpload = pickedDocs.slice(0, availableSlots);

        if (pickedDocs.length > availableSlots) {
          Toast.show({ type: 'info', text2: strings.client.createJob.maxDocumentsAllowed });
        }

        uploadAbortControllerRef.current?.abort();
        const controller = new AbortController();
        uploadAbortControllerRef.current = controller;

        setIsUploadingDoc(true);
        const uploadedDocs: any[] = [];

        for (const doc of docsToUpload) {
          if (controller.signal.aborted) break;

          try {
            const presignedRes = await getPresignedUrl(
              doc.size || 0,
              doc.type || 'application/pdf',
              'job-evidence',
              controller.signal
            );

            if (controller.signal.aborted) break;

            await uploadToS3(
              presignedRes.uploadUrl,
              doc.uri,
              doc.type || 'application/pdf',
              controller.signal
            );

            if (controller.signal.aborted) break;

            uploadedDocs.push({
              ...doc,
              s3Url: presignedRes.key,
              fileName: presignedRes.key?.split('/').pop() || doc.name || 'document',
            });
          } catch (uploadErr: any) {
            if (isUploadAborted(uploadErr, controller.signal)) {
              devDebugger.log('Upload aborted by user in CreateJobScreen');
              break;
            }
            devDebugger.error('Upload error:', uploadErr);
            Toast.show({
              type: 'error',
              text1: strings.client.createJob.uploadFailed,
              text2: strings.client.createJob.couldNotUpload(doc.name || 'document')
            });
          }
        }

        if (!controller.signal.aborted) {
          setDocuments(prev => [...prev, ...uploadedDocs]);
        }
      }
    } catch (err: any) {
      if (isUploadAborted(err, uploadAbortControllerRef.current?.signal)) {
        return;
      }
      Alert.alert(strings.common.error, err.message);
    } finally {
      setIsUploadingDoc(false);
      uploadAbortControllerRef.current = null;
    }
  };

  const removeDocument = (index: number) => {
    setDocuments(prev => prev.filter((_, i) => i !== index));
  };

  // Form Validation
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!jobTitle.trim()) {
      newErrors.jobTitle = strings.validation.jobTitleRequired;
    } else if (jobTitle.length < 3) {
      newErrors.jobTitle = strings.validation.jobTitleMinLength;
    } else if (!/^[a-zA-Z0-9 ]*$/.test(jobTitle)) {
      newErrors.jobTitle = strings.validation.jobTitleAlphanumeric;
    }

    const wordCount = description.trim().split(/\s+/).filter(Boolean).length;
    if (wordCount < 10) {
      newErrors.description = strings.validation.descriptionMinWords || strings.client.createJob.minWordsDesc;
    }

    if (!location.trim()) {
      newErrors.location = strings.validation.locationRequired;
    }

    const contractorCount = Number.parseInt(contractors, 10);
    const maxContractors = settings?.maxContractorsPerJob || 10;
    if (!contractors) {
      newErrors.contractors = strings.client.createJob.contractorMandatory;
    } else if (isNaN(contractorCount) || contractorCount < 1) {
      newErrors.contractors = strings.validation.minContractors;
    } else if (contractorCount > maxContractors) {
      newErrors.contractors = strings.client.createJob.maxContractorsAllowed(maxContractors);
    }

    if (certification.length === 0) {
      newErrors.certification = strings.validation.selectAtLeastOne;
    }

    const startD = new Date(startDate); startD.setHours(0, 0, 0, 0);
    const endD = new Date(endDate); endD.setHours(0, 0, 0, 0);

    if (!ALLOW_TODAY_10MIN_JOB && !isEdit) {
      const minStartD = getMinJobDate();
      minStartD.setHours(0, 0, 0, 0);
      if (startD < minStartD) {
        newErrors.startDate = strings.client.createJob.startDatePast;
      }
    }

    if (endD < startD) {
      newErrors.endDate = strings.client.createJob.endDateBeforeStart;
    }

    const startT = new Date(
      startDate.getFullYear(),
      startDate.getMonth(),
      startDate.getDate(),
      startTime.getHours(),
      startTime.getMinutes(),
      0, 0
    );

    const endT = new Date(
      endDate.getFullYear(),
      endDate.getMonth(),
      endDate.getDate(),
      endTime.getHours(),
      endTime.getMinutes(),
      0, 0
    );

    const currentMinute = new Date();
    currentMinute.setSeconds(0, 0);
    if (startT < currentMinute) {
      newErrors.startTime = strings.client.createJob.startTimePast;
    }
    if (endT < currentMinute) {
      newErrors.endTime = strings.client.createJob.endTimePast;
    }

    const minDurationMs = JOB_DURATION_MS;
    if (endT.getTime() < startT.getTime() + minDurationMs) {
      newErrors.endTime = ALLOW_TODAY_10MIN_JOB
        ? strings.client.createJob.timeDifference
        : strings.client.createJob.timeDifferenceHour;
    }

    const parsedPayRate = parseFloat(payRate);
    if (!payRate.trim()) {
      newErrors.payRate = strings.client.createJob.hourlyRateMandatory;
    } else if (isNaN(parsedPayRate) || parsedPayRate < 1) {
      newErrors.payRate = strings.client.createJob.minHourlyRate;
    }

    if (isRecurring) {
      const parsedDays = parseInt(nDays, 10);
      if (!nDays.trim()) {
        newErrors.nDays = strings.validation.recurringDaysRequired;
      } else if (isNaN(parsedDays) || parsedDays <= 0) {
        newErrors.nDays = strings.validation.recurringDaysZero;
      } else if (parsedDays < minRecurringDays) {
        newErrors.nDays = strings.validation.recurringDaysMin(minRecurringDays);
      } else if (parsedDays > maxRecurringDays) {
        newErrors.nDays = strings.validation.recurringDaysMax(maxRecurringDays);
      }
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      const errorMsg =
        newErrors.startTime ||
        newErrors.endTime ||
        newErrors.nDays ||
        Object.values(newErrors)[0];
      Toast.show({
        type: 'error',
        text2: errorMsg,
      });
    }

    return Object.keys(newErrors).length === 0;
  };

  const formatDatePayload = (date: Date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const formatTimePayload = (date: Date) => {
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const strHours = String(hours).padStart(2, '0');
    return `${strHours}:${minutes} ${ampm}`;
  };

  // Job Payload with recurring parameters when enabled
  const getJobPayload = (saveAsDraft: boolean) => {
    const certNames = certification.map(id => {
      const option = certificationOptions.find(opt => opt.value === id);
      return option ? option.label : id;
    });

    const postOrderDocuments = documents
      .map(doc => doc.s3Url || doc.url)
      .filter(Boolean);

    return {
      saveAsDraft,
      title: jobTitle,
      description,
      location,
      latitude: coordinates?.lat || 0,
      longitude: coordinates?.lng || 0,
      contractorsRequired: Number.parseInt(contractors, 10) || 0,
      requiredCertifications: certification,
      certificationNames: certNames,
      startDate: formatDatePayload(startDate),
      endDate: formatDatePayload(endDate),
      startTime: formatTimePayload(startTime),
      endTime: formatTimePayload(endTime),
      hourlyRate: parseFloat(payRate) || 0,
      timeZone: getCurrentTimeZone(),

      ...(postOrderDocuments.length > 0 ? { postOrderDocuments } : {}),
      selectedDocs: documents,
      _id:
        route.params?.draftData?._id ||
        route.params?.draftData?.id ||
        route.params?.jobData?._id ||
        route.params?.jobData?.id,
      isRecurring,
      ...(isRecurring ? { nDays: Number.parseInt(nDays, 10) || 1 } : {}),
    };
  };

  const handlePreview = () => {
    if (validateForm()) {
      const payload = getJobPayload(false);
      const existingJobId =
        payload?._id ||
        (payload as any)?.id ||
        route.params?.draftData?._id ||
        route.params?.draftData?.id ||
        route.params?.jobData?._id ||
        route.params?.jobData?.id ||
        (route.params as any)?.jobId;

      navigation.navigate('JobPreview', {
        jobData: {
          ...payload,
          isRecurring,
          nDays: isRecurring ? (Number.parseInt(nDays, 10) || 1) : undefined,
        },
        jobId: existingJobId,
        isCommingfromDraft: route.params?.isCommingfromDraft || false
      });
    }
  };

  const handleSaveAsDraft = async () => {
    if (validateForm()) {
      try {
        setIsSubmitting(true);
        const { certificationNames: _, selectedDocs: __, ...payload } = getJobPayload(true);
        const response = await JobService.createJob(payload);

        if (response.success) {
          Toast.show({
            type: 'success',
            text1: strings.client.createJob.success,
            text2: strings.client.createJob.jobSavedDraft,
          });
          isLeavingRef.current = true;
          navigation.goBack();
        } else {
          Toast.show({
            type: 'error',
            text2: response.message || strings.client.createJob.failedSaveDraft,
          });
        }
      } catch (error: any) {
        Toast.show({
          type: 'error',
          text2: error.message || strings.client.createJob.somethingWentWrong,
        });
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleUpdateJob = async () => {
    if (!description.trim()) {
      setErrors(p => ({ ...p, description: strings.validation.fieldRequired }));
      return;
    }

    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);
      const jobId =
        route.params?.draftData?._id ||
        route.params?.draftData?.id ||
        route.params?.jobData?._id ||
        route.params?.jobData?.id;
      if (!jobId) throw new Error('Job ID not found');

      const payload = {
        contractorsRequired: Number.parseInt(contractors, 10) || 0,
        description: description,
        ...(isEditable ? {
          startDate: formatDatePayload(startDate),
          endDate: formatDatePayload(endDate),
          startTime: formatTimePayload(startTime),
          endTime: formatTimePayload(endTime),
          timeZone: getCurrentTimeZone(),
          title: jobTitle,
          isRecurring,
          ...(isRecurring ? { nDays: Number.parseInt(nDays, 10) || 1 } : {}),
        } : {}),
      };

      const response = await JobService.editJob(jobId, payload);

      if (response.success) {
        Toast.show({
          type: 'success',
          text1: strings.client.createJob.success,
          text2: strings.client.createJob.jobUpdatedSuccess,
        });
        if (route.params?.onJobUpdated) {
          route.params.onJobUpdated(response.data);
        }
        navigation.goBack();
      } else {
        Toast.show({
          type: 'error',
          text2: response.message || strings.client.createJob.failedUpdateJob,
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text2: error.message || strings.client.createJob.somethingWentWrong,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Date/Time confirmations
  const onConfirmStartDate = (d: Date) => {
    setOpenStart(false);
    setStartDate(d);
    setEndDate(d);
  };

  const onConfirmEndDate = (d: Date) => {
    setOpenEnd(false);
    setEndDate(d);
  };

  const onConfirmStartTime = (d: Date) => {
    setOpenStartTime(false);
    setStartTime(d);
    const autoEnd = new Date(d.getTime() + JOB_DURATION_MS);
    setEndTime(autoEnd);
    setErrors(p => ({ ...p, startTime: '', endTime: '' }));
  };

  const onConfirmEndTime = (d: Date) => {
    const absoluteStart = new Date(
      startDate.getFullYear(),
      startDate.getMonth(),
      startDate.getDate(),
      startTime.getHours(),
      startTime.getMinutes(),
      0, 0
    );
    const absoluteEnd = new Date(
      endDate.getFullYear(),
      endDate.getMonth(),
      endDate.getDate(),
      d.getHours(),
      d.getMinutes(),
      0, 0
    );

    const now = new Date();

    if (absoluteEnd < now) {
      Toast.show({
        type: 'error',
        text2: strings.client.createJob.endTimePast
      });
      return;
    }

    const minDurationMs = JOB_DURATION_MS;
    if (absoluteEnd.getTime() < absoluteStart.getTime() + minDurationMs) {
      Toast.show({
        type: 'error',
        text2: ALLOW_TODAY_10MIN_JOB
          ? strings.client.createJob.timeDifference
          : strings.client.createJob.timeDifferenceHour,
      });
      setOpenEndTime(false);
      return;
    }

    if (absoluteEnd <= absoluteStart) {
      Toast.show({
        type: 'error',
        text2: strings.validation.endTimeBeforeStart
      });
      setOpenEndTime(false);
      return;
    }

    setOpenEndTime(false);
    setEndTime(d);
    setErrors(p => ({ ...p, endTime: '' }));
  };

  const formatDate = (date: Date) => getLocalDateTime(date).date;
  const formatTime = (date: Date) => getLocalDateTime(date).time;

  return {
    navigation,
    route,
    settings,
    isEdit,
    isEditable,
    isLoadingJobDetails,
    isSubmitting,
    jobTitle,
    setJobTitle,
    description,
    setDescription,
    location,
    setLocation,
    coordinates,
    setCoordinates,
    contractors,
    setContractors,
    certification,
    setCertification,
    payRate,
    setPayRate,
    certificationOptions,
    startDate,
    endDate,
    startTime,
    endTime,
    openStart,
    setOpenStart,
    openEnd,
    setOpenEnd,
    openStartTime,
    setOpenStartTime,
    openEndTime,
    setOpenEndTime,
    documents,
    setDocuments,
    isUploadingDoc,
    errors,
    setErrors,
    showDiscardPopup,
    confirmDiscard,
    cancelDiscard,
    handleBack,
    handlePickDocument,
    removeDocument,
    handlePreview,
    handleSaveAsDraft,
    handleUpdateJob,
    onConfirmStartDate,
    onConfirmEndDate,
    onConfirmStartTime,
    onConfirmEndTime,
    formatDate,
    formatTime,
    // Recurring state & actions
    isRecurring,
    nDays,
    setNDays: handleSetNDays,
    toggleRecurring,
    maxRecurringDays,
    minRecurringDays,
  };
};

export default useCreateJobViewModel;
