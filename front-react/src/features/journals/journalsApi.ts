import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '../../api/baseQuery';

export type JournalFieldDataType = 'string' | 'number' | 'date' | 'time' | 'boolean';
export type JournalFieldEditorType =
  'text' | 'textarea' | 'number' | 'date' | 'time' | 'checkbox' | 'select';

export interface SelectOptionItem {
  value: string;
  label: string;
}

export interface SelectSourceMeta {
  mode: 'static' | 'directory';
  options?: SelectOptionItem[];
  endpoint?: string;
  valueField?: string;
  labelField?: string;
}

export interface FieldValidationMeta {
  minLength?: number | null;
  maxLength?: number | null;
  pattern?: string | null;
  patternMessage?: string | null;
  min?: number | null;
  max?: number | null;
}

export interface JournalFieldMeta {
  key: string;
  label: string;
  dataType: JournalFieldDataType;
  editorType: JournalFieldEditorType;
  required: boolean;
  validation?: FieldValidationMeta | null;
  selectSource?: SelectSourceMeta | null;
}

export interface JournalMeta {
  id: number;
  code: string;
  title: string;
  description?: string | null;
  requiresApproval: boolean;
  isActive: boolean;
  fields: JournalFieldMeta[];
}

export interface JournalUpsertRequest {
  code: string;
  title: string;
  description?: string;
  requiresApproval: boolean;
  isActive: boolean;
  fields: JournalFieldMeta[];
}

export interface ApproverInfo {
  profileId: number;
  fullName: string;
  approvedAt: string;
}

export interface JournalRecord {
  id: number;
  journalId: number;
  recordDate: string;
  authorProfileId: number;
  authorFullName: string;
  data: Record<string, unknown>;
  isApproved: boolean;
  approvers: ApproverInfo[];
  canEdit: boolean;
  canDelete: boolean;
  canApprove: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface JournalRecordsPage {
  content: JournalRecord[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface GetJournalRecordsParams {
  journalId: number;
  from: string;
  to: string;
  page: number;
  size: number;
}

export const journalsApi = createApi({
  reducerPath: 'journalsApi',
  baseQuery: axiosBaseQuery(),
  tagTypes: ['JournalsMeta', 'JournalRecords'],
  endpoints: (builder) => ({
    getJournals: builder.query<JournalMeta[], void>({
      query: () => ({ url: '/journals', method: 'GET' }),
      providesTags: ['JournalsMeta'],
      keepUnusedDataFor: 0,
    }),
    // ...
    getJournalRecords: builder.query<JournalRecordsPage, GetJournalRecordsParams>({
      query: ({ journalId, from, to, page, size }) => ({
        url: `/journals/${journalId}/records`,
        method: 'GET',
        params: { from, to, page, size },
      }),
      providesTags: ['JournalRecords'],
      keepUnusedDataFor: 0,
    }),

    createJournal: builder.mutation<JournalMeta, JournalUpsertRequest>({
      query: (data) => ({ url: '/journals', method: 'POST', data }),
      invalidatesTags: ['JournalsMeta'],
    }),
    updateJournal: builder.mutation<
      JournalMeta,
      { id: number; data: JournalUpsertRequest }
    >({
      query: ({ id, data }) => ({ url: `/journals/${id}`, method: 'PUT', data }),
      invalidatesTags: ['JournalsMeta', 'JournalRecords'],
    }),
    deleteJournal: builder.mutation<boolean, number>({
      query: (id) => ({ url: `/journals/${id}`, method: 'DELETE' }),
      invalidatesTags: ['JournalsMeta'],
    }),

    createJournalRecord: builder.mutation<
      JournalRecord,
      { journalId: number; recordDate: string; data: Record<string, unknown> }
    >({
      query: ({ journalId, recordDate, data }) => ({
        url: `/journals/${journalId}/records`,
        method: 'POST',
        data: { recordDate, data },
      }),
      invalidatesTags: ['JournalRecords'],
    }),
    updateJournalRecord: builder.mutation<
      JournalRecord,
      { recordId: number; recordDate: string; data: Record<string, unknown> }
    >({
      query: ({ recordId, recordDate, data }) => ({
        url: `/journals/records/${recordId}`,
        method: 'PUT',
        data: { recordDate, data },
      }),
      invalidatesTags: ['JournalRecords'],
    }),
    deleteJournalRecord: builder.mutation<boolean, number>({
      query: (recordId) => ({
        url: `/journals/records/${recordId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['JournalRecords'],
    }),
    approveJournalRecord: builder.mutation<JournalRecord, number>({
      query: (recordId) => ({
        url: `/journals/records/${recordId}/approve`,
        method: 'POST',
      }),
      invalidatesTags: ['JournalRecords'],
    }),
  }),
});

export const {
  useGetJournalsQuery,
  useCreateJournalMutation,
  useUpdateJournalMutation,
  useDeleteJournalMutation,
  useGetJournalRecordsQuery,
  useLazyGetJournalRecordsQuery,
  useCreateJournalRecordMutation,
  useUpdateJournalRecordMutation,
  useDeleteJournalRecordMutation,
  useApproveJournalRecordMutation,
} = journalsApi;
