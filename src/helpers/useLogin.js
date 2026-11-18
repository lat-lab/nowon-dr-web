import React from 'react'
import {useDispatch} from 'react-redux'
import {authActions} from '../actions/auth.action'
import {encryptPassword} from './utility'

// 참여자 로그인과 운영자 로그인이 함께 쓰는 로그인 입력·요청 처리
//  - loginType: 참여자 화면 'APP', 운영자 화면 'ADMIN' (서버가 권한과 맞는지 확인한다)
//  - redirectPath: 로그인 성공 후 이동할 경로
export default function useLogin({loginType = 'APP', redirectPath = '/'} = {}) {
  const dispatch = useDispatch()

  const [values, setValues] = React.useState({id: '', pwd: ''})
  const [isError, setIsError] = React.useState({id: false, pwd: false, login: false})
  const [isKeepLogin, setIsKeepLogin] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)

  const handleOnChange = (id, value) => {
    setValues((state) => ({...state, [id]: value}))
    if (value && isError[id]) {
      setIsError((state) => ({...state, [id]: false}))
    }
  }

  const login = () => {
    const id = (values.id || '').replace(/\s/gi, '')
    const pwd = (values.pwd || '').replace(/\s/gi, '')

    if (!id || !pwd) {
      setIsError((state) => ({...state, id: !id, pwd: !pwd, login: false}))
      return
    }
    if (isLoading) return

    setIsLoading(true)
    // 비밀번호는 MD5 로 바꿔 보낸다 (서버가 BCrypt 로 대조)
    dispatch(authActions.login({userId: id, pwd: encryptPassword(pwd), loginType, isKeepLogin}))
      .unwrap()
      .then((response) => {
        if (response.code === 200) {
          window.location.href = redirectPath
        }
      })
      .catch((e) => {
        // 서버가 준 문구(ko)가 있으면 그대로, 없으면(서버 미응답 등) 기본 문구
        const message =
          (e && e.data && e.data.ko) || '로그인하지 못했습니다. 잠시 후 다시 시도해주세요.'
        setIsError((state) => ({...state, login: message}))
      })
      .finally(() => setIsLoading(false))
  }

  return {
    values,
    isError,
    isKeepLogin,
    isLoading,
    setIsKeepLogin,
    handleOnChange,
    login,
  }
}
