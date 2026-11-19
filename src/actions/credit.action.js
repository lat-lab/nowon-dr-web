import {createAsyncThunk, createSlice} from '@reduxjs/toolkit'
import {toRejectValue} from '../helpers/utility'

// api
import * as CreditAPI from '../services/credit.service'

export const getCredits = createAsyncThunk('credit/GET_CREDITS', async (param, {rejectWithValue}) => {
  try {
    const response = await CreditAPI.getCredits()
    return response.data
  } catch (e) {
    return rejectWithValue(toRejectValue(e))
  }
})

const initialState = {
  credits: null, // {balance, pendingAmount, expectedBalance, pending, history}
}

const credit = createSlice({
  name: 'credit',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // 크레딧
    builder.addCase(getCredits.fulfilled, (state, {payload}) => {
      state.credits = payload.data
    })
  },
})

export const creditActions = {
  ...credit.actions,
  getCredits,
}
export default credit.reducer
