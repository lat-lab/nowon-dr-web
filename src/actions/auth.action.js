import {createAsyncThunk, createSlice} from '@reduxjs/toolkit'
import {toRejectValue} from '../helpers/utility'
import {saveToken, clearToken} from '../helpers/token'

// api
import * as AuthAPI from '../services/auth.service'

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

export const putPassword = createAsyncThunk('auth/PUT_PASSWORD', async (param, {rejectWithValue}) => {
  try {
    const response = await AuthAPI.putPassword(param)
    return response.data
  } catch (e) {
    return rejectWithValue(toRejectValue(e))
  }
})

export const postWithdraw = createAsyncThunk('auth/POST_WITHDRAW', async (param, {rejectWithValue}) => {
  try {
    const response = await AuthAPI.postWithdraw(param)
    return response.data
  } catch (e) {
    return rejectWithValue(toRejectValue(e))
  }
})

const initialState = {
  loginUserInfo: null,
}

const auth = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    resetAuthState(state, {payload}) {
      clearToken()
      state.loginUserInfo = null
    },
  },
  extraReducers: (builder) => {
    // 로그인
    builder.addCase(login.fulfilled, (state, {payload}) => {
      // "로그인 유지"를 선택한 경우에만 브라우저를 닫아도 남는다
      saveToken(payload.data, payload.isKeepLogin)
    })

    // 로그아웃
    builder.addCase(logout.fulfilled, (state, {payload}) => {
      clearToken()
      state.loginUserInfo = null
    })

    // 회원 탈퇴: 토큰을 지운다
    builder.addCase(postWithdraw.fulfilled, (state) => {
      clearToken()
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
  putPassword,
  postWithdraw,
}
export default auth.reducer
