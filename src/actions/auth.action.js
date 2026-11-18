import {createAsyncThunk, createSlice} from '@reduxjs/toolkit'
import {storage} from '../helpers/storage'

// api
import * as AuthAPI from '../services/auth.service'

// 서버가 응답하지 않을 때(네트워크 오류 등)도 화면에서 같은 모양으로 다룰 수 있게 한다
const toRejectValue = (e) =>
  e.response && e.response.data && typeof e.response.data === 'object'
    ? e.response.data
    : {status: 'ERROR', code: e.response ? e.response.status : 0, data: null}

export const login = createAsyncThunk('auth/LOGIN', async (param, {rejectWithValue}) => {
  try {
    const {isKeepLogin, ...loginParam} = param
    const response = await AuthAPI.login(loginParam)
    return {...response.data, isKeepLogin}
  } catch (e) {
    return rejectWithValue(toRejectValue(e))
  }
})

export const logout = createAsyncThunk('auth/LOGOUT', async (param, {rejectWithValue}) => {
  try {
    const response = await AuthAPI.logout()
    return response.data
  } catch (e) {
    return rejectWithValue(toRejectValue(e))
  }
})

export const getUserInfo = createAsyncThunk(
  'auth/GET_USER_INFO',
  async (param, {rejectWithValue}) => {
    try {
      const response = await AuthAPI.getUserInfo()
      return response.data
    } catch (e) {
      return rejectWithValue(toRejectValue(e))
    }
  },
)

const initialState = {
  loginUserInfo: null,
}

const auth = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    resetAuthState(state, {payload}) {
      storage.clear()
      localStorage.clear()
      state.loginUserInfo = null
    },
  },
  extraReducers: (builder) => {
    // 로그인
    builder.addCase(login.fulfilled, (state, {payload}) => {
      const {accessToken, refreshToken} = payload.data
      storage.set('accessToken', accessToken)
      storage.set('refreshToken', refreshToken)
      // "로그인 유지"를 선택한 경우에만 브라우저를 닫아도 남도록 localStorage 에 저장한다
      if (payload.isKeepLogin) {
        localStorage.setItem('accessToken', accessToken)
        localStorage.setItem('refreshToken', refreshToken)
      }
    })

    // 로그아웃
    builder.addCase(logout.fulfilled, (state, {payload}) => {
      storage.clear()
      localStorage.clear()
      state.loginUserInfo = null
    })

    // 로그인 사용자 정보 조회
    builder.addCase(getUserInfo.fulfilled, (state, {payload}) => {
      const loginUserInfo = payload.data
      state.loginUserInfo = loginUserInfo
    })
  },
})

export const authActions = {
  ...auth.actions,
  login,
  logout,
  getUserInfo,
}
export default auth.reducer
