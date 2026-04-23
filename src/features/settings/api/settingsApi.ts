import { baseApi } from "../../../core/api/baseApi";

export interface SystemSetting {
  setting_key: string;
  setting_value: number;
  string_value?: string | null;
  description?: string;
  updated_at: string;
}

export const settingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSystemSettings: builder.query<SystemSetting[], void>({
      query: () => 'settings',
      providesTags: ['Settings'],
    }),
    updateSystemSetting: builder.mutation<SystemSetting, { key: string; setting: Partial<SystemSetting> }>({
      query: ({ key, setting }) => ({
        url: `settings/${key}`,
        method: 'PUT',
        body: {
          setting_value: Number(setting.setting_value ?? 0),
          string_value: setting.string_value ?? null,
          description: setting.description ?? null,
        },
      }),
      invalidatesTags: ['Settings'],
    }),
  }),
});

export const {
  useGetSystemSettingsQuery,
  useUpdateSystemSettingMutation,
} = settingsApi;
