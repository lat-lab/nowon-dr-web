import {createAsyncThunk, createSlice} from '@reduxjs/toolkit'
import {toRejectValue} from '../helpers/utility'

import * as SettingsAPI from '../services/settings.service'

export const getSettings = createAsyncThunk('settings/GET_SETTINGS', async (param, {rejectWithValue}) => {
  try {
    const response = await SettingsAPI.getSettings()
    return response.data
  } catch (e) {
    return rejectWithValue(toRejectValue(e))
  }
})

export const putNotification = createAsyncThunk('settings/PUT_NOTIFICATION', async (param, {rejectWithValue}) => {
  try {
    const response = await SettingsAPI.putNotification(param)
    return response.data
  } catch (e) {
    return rejectWithValue(toRejectValue(e))
  }
})

const initialState = {
  settings: null,
}

const settings = createSlice({
  name: 'settings',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getSettings.fulfilled, (state, {payload}) => {
      state.settings = payload.data
    })
  },
})

export const settingsActions = {
  ...settings.actions,
  getSettings,
  putNotification,
}
export default settings.reducer
