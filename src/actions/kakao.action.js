import {createAsyncThunk, createSlice} from '@reduxjs/toolkit'
import {toRejectValue} from '../helpers/utility'
import {storage} from '../helpers/storage'
import {saveToken} from '../helpers/token'

import * as KakaoAPI from '../services/kakao.service'

// 카카오 가입 전 임시 정보를 담아 두는 sessionStorage 키
export const KAKAO_SIGNUP_KEY = 'kakaoSignup'

export const getKakaoConfig = createAsyncThunk(
  'kakao/GET_KAKAO_CONFIG',
  async (param, {rejectWithValue}) => {
    try {
      const response = await KakaoAPI.getKakaoConfig()
      return response.data
    } catch (e) {
      return rejectWithValue(toRejectValue(e))
    }
  },
)

export const postKakaoLogin = createAsyncThunk(
  'kakao/POST_KAKAO_LOGIN',
  async (param, {rejectWithValue}) => {
    try {
      const response = await KakaoAPI.postKakaoLogin(param)
      return response.data
    } catch (e) {
      return rejectWithValue(toRejectValue(e))
    }
  },
)

export const postKakaoSignup = createAsyncThunk(
  'kakao/POST_KAKAO_SIGNUP',
  async (param, {rejectWithValue}) => {
    try {
      const response = await KakaoAPI.postKakaoSignup(param)
      return response.data
    } catch (e) {
      return rejectWithValue(toRejectValue(e))
    }
  },
)

const initialState = {
  kakaoConfig: null,
}

const kakao = createSlice({
  name: 'kakao',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getKakaoConfig.fulfilled, (state, {payload}) => {
      state.kakaoConfig = payload.data
    })

    // 카카오 로그인은 항상 로그인을 유지한다
    builder.addCase(postKakaoLogin.fulfilled, (state, {payload}) => {
      const data = payload.data || {}
      if (data.registered) {
        saveToken(data, true)
      } else {
        storage.set(KAKAO_SIGNUP_KEY, {signupToken: data.signupToken, profile: data.profile})
      }
    })

    // 관리사무소 확인 중(PENDING)이어도 토큰을 받아 바로 로그인된다
    builder.addCase(postKakaoSignup.fulfilled, (state, {payload}) => {
      storage.remove(KAKAO_SIGNUP_KEY)
      saveToken(payload.data, true)
    })
  },
})

export const kakaoActions = {
  ...kakao.actions,
  getKakaoConfig,
  postKakaoLogin,
  postKakaoSignup,
}
export default kakao.reducer
