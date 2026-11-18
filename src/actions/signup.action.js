import {createAsyncThunk, createSlice} from '@reduxjs/toolkit'
import {toRejectValue} from '../helpers/utility'

// api
import * as SignupAPI from '../services/signup.service'

export const getSignupOptions = createAsyncThunk(
  'signup/GET_SIGNUP_OPTIONS',
  async (param, {rejectWithValue}) => {
    try {
      const response = await SignupAPI.getSignupOptions()
      return response.data
    } catch (e) {
      return rejectWithValue(toRejectValue(e))
    }
  },
)

export const getSignupHouseholds = createAsyncThunk(
  'signup/GET_SIGNUP_HOUSEHOLDS',
  async (siteUuid, {rejectWithValue}) => {
    try {
      const response = await SignupAPI.getSignupHouseholds(siteUuid)
      return response.data
    } catch (e) {
      return rejectWithValue(toRejectValue(e))
    }
  },
)

export const getTerms = createAsyncThunk('signup/GET_TERMS', async (termsId, {rejectWithValue}) => {
  try {
    const response = await SignupAPI.getTerms(termsId)
    return response.data
  } catch (e) {
    return rejectWithValue(toRejectValue(e))
  }
})

export const postSignup = createAsyncThunk('signup/POST_SIGNUP', async (param, {rejectWithValue}) => {
  try {
    const response = await SignupAPI.postSignup(param)
    return response.data
  } catch (e) {
    return rejectWithValue(toRejectValue(e))
  }
})

const initialState = {
  signupOptions: null, // {sites, ageGroups, terms}
  householdOptions: null, // {dongs: [{dong, hos}]}
}

const signup = createSlice({
  name: 'signup',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // 가입 화면 선택 항목
    builder.addCase(getSignupOptions.fulfilled, (state, {payload}) => {
      state.signupOptions = payload.data
    })

    // 동·호수 목록
    builder.addCase(getSignupHouseholds.pending, (state) => {
      state.householdOptions = null
    })
    builder.addCase(getSignupHouseholds.fulfilled, (state, {payload}) => {
      state.householdOptions = payload.data
    })
  },
})

export const signupActions = {
  ...signup.actions,
  getSignupOptions,
  getSignupHouseholds,
  getTerms,
  postSignup,
}
export default signup.reducer
