import { baseApi } from "../../../core/api/baseApi";

export interface SystemSetting {
  setting_key: string;
  setting_value: number;
  description?: string;
  updated_at: string;
}

export const settingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSystemSettings: builder.query<SystemSetting[], void>({
      queryFn: async () => ({ data: [] }),
      providesTags: ['Settings'],
    }),
    updateSystemSetting: builder.mutation<SystemSetting, { key: string; setting: Partial<SystemSetting> }>({
      queryFn: async ({ key, setting }) => ({
        data: {
          setting_key: key,
          setting_value: Number(setting.setting_value ?? 0),
          description: setting.description,
          updated_at: new Date().toISOString(),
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
