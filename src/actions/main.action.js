import {createAsyncThunk, createSlice} from '@reduxjs/toolkit'
import {toRejectValue} from '../helpers/utility'

import * as MainAPI from '../services/main.service'

export const getMain = createAsyncThunk('main/GET_MAIN', async (param, {rejectWithValue}) => {
  try {
    const response = await MainAPI.getMain()
    return response.data
  } catch (e) {
    return rejectWithValue(toRejectValue(e))
  }
})

export const postParticipation = createAsyncThunk('main/POST_PARTICIPATION', async (param, {rejectWithValue}) => {
  try {
    const response = await MainAPI.postParticipation(param)
    return response.data
  } catch (e) {
    return rejectWithValue(toRejectValue(e))
  }
})

export const putGuideCheck = createAsyncThunk('main/PUT_GUIDE_CHECK', async (param, {rejectWithValue}) => {
  try {
    const response = await MainAPI.putGuideCheck(param)
    return response.data
  } catch (e) {
    return rejectWithValue(toRejectValue(e))
  }
})

const initialState = {
  main: null,
}

const main = createSlice({
  name: 'main',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getMain.fulfilled, (state, {payload}) => {
      state.main = payload.data
    })
  },
})

export const mainActions = {
  ...main.actions,
  getMain,
  postParticipation,
  putGuideCheck,
}
export default main.reducer
