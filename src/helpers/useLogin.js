import React from 'react'
import {useDispatch} from 'react-redux'
import {authActions} from '../actions/auth.action'
import {encryptPassword} from './utility'

// loginType: 참여자 화면 'APP', 운영자 화면 'ADMIN' (서버가 권한과 맞는지 확인한다)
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
    dispatch(authActions.login({userId: id, pwd: encryptPassword(pwd), loginType, isKeepLogin}))
      .unwrap()
      .then((response) => {
        if (response.code === 200) {
          window.location.href = redirectPath
        }
      })
      .catch((e) => {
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
