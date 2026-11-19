import {createAsyncThunk, createSlice} from '@reduxjs/toolkit'
import {toRejectValue} from '../helpers/utility'

// api
import * as NoticeAPI from '../services/notice.service'

export const getNotices = createAsyncThunk('notice/GET_NOTICES', async (param, {rejectWithValue}) => {
  try {
    const response = await NoticeAPI.getNotices()
    return response.data
  } catch (e) {
    return rejectWithValue(toRejectValue(e))
  }
})

export const getNotice = createAsyncThunk('notice/GET_NOTICE', async (param, {rejectWithValue}) => {
  try {
    const response = await NoticeAPI.getNotice(param)
    return response.data
  } catch (e) {
    return rejectWithValue(toRejectValue(e))
  }
})

const initialState = {
  noticeList: null, // [{noticeId, title, createdDate, isNew}]
}

const notice = createSlice({
  name: 'notice',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // 공지사항 목록
    builder.addCase(getNotices.fulfilled, (state, {payload}) => {
      state.noticeList = payload.data
    })
  },
})

export const noticeActions = {
  ...notice.actions,
  getNotices,
  getNotice,
}
export default notice.reducer
