import {createAsyncThunk, createSlice} from '@reduxjs/toolkit'
import {toRejectValue} from '../helpers/utility'

// api
import * as AdminAPI from '../services/admin.service'

// 운영자 화면의 요청은 모양이 같으므로 한 번에 만든다 (요청 → response.data, 실패 → 서버 오류 응답)
const thunk = (type, api) =>
  createAsyncThunk(`admin/${type}`, async (param, {rejectWithValue}) => {
    try {
      const response = await api(param)
      return response.data
    } catch (e) {
      return rejectWithValue(toRejectValue(e))
    }
  })

// 메인
export const getDashboard = thunk('GET_DASHBOARD', AdminAPI.getDashboard)
// 크레딧 관리
export const getCredits = thunk('GET_CREDITS', AdminAPI.getCredits)
export const putCreditPay = thunk('PUT_CREDIT_PAY', AdminAPI.putCreditPay)
export const putCreditConfirm = thunk('PUT_CREDIT_CONFIRM', AdminAPI.putCreditConfirm)
// 참여자(거주자) 관리
export const getHouseholds = thunk('GET_HOUSEHOLDS', AdminAPI.getHouseholds)
export const putResetPassword = thunk('PUT_RESET_PASSWORD', AdminAPI.putResetPassword)
// 이벤트 관리
export const getEvents = thunk('GET_EVENTS', AdminAPI.getEvents)
export const getEventOptions = thunk('GET_EVENT_OPTIONS', AdminAPI.getEventOptions)
export const getEventParticipants = thunk('GET_EVENT_PARTICIPANTS', AdminAPI.getEventParticipants)
export const postEvent = thunk('POST_EVENT', AdminAPI.postEvent)
export const postEventCancel = thunk('POST_EVENT_CANCEL', AdminAPI.postEventCancel)
// 알람 관리
export const getAlarms = thunk('GET_ALARMS', AdminAPI.getAlarms)
export const getAlarmOptions = thunk('GET_ALARM_OPTIONS', AdminAPI.getAlarmOptions)
// 기타
export const getSiteInfo = thunk('GET_SITE_INFO', AdminAPI.getSiteInfo)
export const getNotices = thunk('GET_NOTICES', AdminAPI.getNotices)
export const getNotice = thunk('GET_NOTICE', AdminAPI.getNotice)
export const postNotice = thunk('POST_NOTICE', AdminAPI.postNotice)
export const putNotice = thunk('PUT_NOTICE', AdminAPI.putNotice)
export const deleteNotice = thunk('DELETE_NOTICE', AdminAPI.deleteNotice)

// 참여자 목록 엑셀: 파일(blob)이라 응답을 그대로 돌려준다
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

const initialState = {
  dashboard: null, // {siteName, householdCount, power, campaign, credit}
  alarmOptions: null, // {alarmTypes, channels}
  siteInfo: null,
}

const admin = createSlice({
  name: 'admin',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // 메인
    builder.addCase(getDashboard.fulfilled, (state, {payload}) => {
      state.dashboard = payload.data
    })
    // 알람 조회 조건
    builder.addCase(getAlarmOptions.fulfilled, (state, {payload}) => {
      state.alarmOptions = payload.data
    })
    // 건물 기본 정보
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
  putResetPassword,
  getEvents,
  getEventOptions,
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
