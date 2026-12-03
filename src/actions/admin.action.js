import {createAsyncThunk, createSlice} from '@reduxjs/toolkit'
import {toRejectValue} from '../helpers/utility'

import * as AdminAPI from '../services/admin.service'

// 운영자 화면의 요청은 모양이 같아 한 번에 만든다
const thunk = (type, api) =>
  createAsyncThunk(`admin/${type}`, async (param, {rejectWithValue}) => {
    try {
      const response = await api(param)
      return response.data
    } catch (e) {
      return rejectWithValue(toRejectValue(e))
    }
  })

export const getDashboard = thunk('GET_DASHBOARD', AdminAPI.getDashboard)
export const getCredits = thunk('GET_CREDITS', AdminAPI.getCredits)
export const putCreditPay = thunk('PUT_CREDIT_PAY', AdminAPI.putCreditPay)
export const putCreditConfirm = thunk('PUT_CREDIT_CONFIRM', AdminAPI.putCreditConfirm)
export const getHouseholds = thunk('GET_HOUSEHOLDS', AdminAPI.getHouseholds)
export const putHouseholdApprove = thunk('PUT_HOUSEHOLD_APPROVE', AdminAPI.putHouseholdApprove)
export const putHouseholdReject = thunk('PUT_HOUSEHOLD_REJECT', AdminAPI.putHouseholdReject)
export const putResetPassword = thunk('PUT_RESET_PASSWORD', AdminAPI.putResetPassword)
export const deleteHousehold = thunk('DELETE_HOUSEHOLD', AdminAPI.deleteHousehold)
export const getResidents = thunk('GET_RESIDENTS', AdminAPI.getResidents)
export const postResident = thunk('POST_RESIDENT', AdminAPI.postResident)
export const putResident = thunk('PUT_RESIDENT', AdminAPI.putResident)
export const deleteResident = thunk('DELETE_RESIDENT', AdminAPI.deleteResident)
export const postResidentImport = thunk('POST_RESIDENT_IMPORT', AdminAPI.postResidentImport)
export const getEvents = thunk('GET_EVENTS', AdminAPI.getEvents)
export const getEventOptions = thunk('GET_EVENT_OPTIONS', AdminAPI.getEventOptions)
export const getEventExpectedBaseline = thunk('GET_EVENT_EXPECTED_BASELINE', AdminAPI.getEventExpectedBaseline)
export const getEventParticipants = thunk('GET_EVENT_PARTICIPANTS', AdminAPI.getEventParticipants)
export const postEvent = thunk('POST_EVENT', AdminAPI.postEvent)
export const postEventCancel = thunk('POST_EVENT_CANCEL', AdminAPI.postEventCancel)
export const getAlarms = thunk('GET_ALARMS', AdminAPI.getAlarms)
export const getAlarmOptions = thunk('GET_ALARM_OPTIONS', AdminAPI.getAlarmOptions)
export const getSiteInfo = thunk('GET_SITE_INFO', AdminAPI.getSiteInfo)
export const getNotices = thunk('GET_NOTICES', AdminAPI.getNotices)
export const getNotice = thunk('GET_NOTICE', AdminAPI.getNotice)
export const postNotice = thunk('POST_NOTICE', AdminAPI.postNotice)
export const putNotice = thunk('PUT_NOTICE', AdminAPI.putNotice)
export const deleteNotice = thunk('DELETE_NOTICE', AdminAPI.deleteNotice)

// 파일(blob)이라 응답을 그대로 돌려준다
export const getHouseholdsExport = createAsyncThunk(
  'admin/GET_HOUSEHOLDS_EXPORT',
  async (param, {rejectWithValue}) => {
    try {
      const response = await AdminAPI.getHouseholdsExport(param)
      return {blob: response.data, disposition: response.headers['content-disposition']}
    } catch (e) {
      return rejectWithValue({status: 'ERROR', code: e.response ? e.response.status : 0, data: null})
    }
  },
)

export const getResidentTemplate = createAsyncThunk('admin/GET_RESIDENT_TEMPLATE', async (param, {rejectWithValue}) => {
  try {
    const response = await AdminAPI.getResidentTemplate()
    return {blob: response.data, disposition: response.headers['content-disposition']}
  } catch (e) {
    return rejectWithValue({status: 'ERROR', code: e.response ? e.response.status : 0, data: null})
  }
})

const initialState = {
  dashboard: null,
  alarmOptions: null,
  siteInfo: null,
}

const admin = createSlice({
  name: 'admin',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getDashboard.fulfilled, (state, {payload}) => {
      state.dashboard = payload.data
    })
    builder.addCase(getAlarmOptions.fulfilled, (state, {payload}) => {
      state.alarmOptions = payload.data
    })
    builder.addCase(getSiteInfo.fulfilled, (state, {payload}) => {
      state.siteInfo = payload.data
    })
  },
})

export const adminActions = {
  ...admin.actions,
  getDashboard,
  getCredits,
  putCreditPay,
  putCreditConfirm,
  getHouseholds,
  getHouseholdsExport,
  getResidentTemplate,
  postResidentImport,
  putHouseholdApprove,
  putHouseholdReject,
  putResetPassword,
  deleteHousehold,
  getResidents,
  postResident,
  putResident,
  deleteResident,
  getEvents,
  getEventOptions,
  getEventExpectedBaseline,
  getEventParticipants,
  postEvent,
  postEventCancel,
  getAlarms,
  getAlarmOptions,
  getSiteInfo,
  getNotices,
  getNotice,
  postNotice,
  putNotice,
  deleteNotice,
}
export default admin.reducer
