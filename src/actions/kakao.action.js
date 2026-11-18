import {createAsyncThunk, createSlice} from '@reduxjs/toolkit'
import {toRejectValue} from '../helpers/utility'
import {storage} from '../helpers/storage'
import {saveToken} from '../helpers/token'

// api
import * as KakaoAPI from '../services/kakao.service'

// 카카오 가입 전 임시 정보(signupToken, 카카오에서 받은 정보)를 담아 두는 sessionStorage 키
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
  kakaoConfig: null, // {enabled, authorizeUrl}
}

const kakao = createSlice({
  name: 'kakao',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getKakaoConfig.fulfilled, (state, {payload}) => {
      state.kakaoConfig = payload.data
    })

    // 카카오 로그인: 가입된 계정이면 토큰 저장, 아니면 가입 화면에서 쓸 임시 정보 저장
    builder.addCase(postKakaoLogin.fulfilled, (state, {payload}) => {
      const data = payload.data || {}
      if (data.registered) {
        saveToken(data)
      } else {
        storage.set(KAKAO_SIGNUP_KEY, {signupToken: data.signupToken, profile: data.profile})
      }
    })

    // 카카오 가입: 바로 로그인된다
    builder.addCase(postKakaoSignup.fulfilled, (state, {payload}) => {
      storage.remove(KAKAO_SIGNUP_KEY)
      saveToken(payload.data)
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
