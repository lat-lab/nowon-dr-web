import React from 'react'
import {Outlet, useNavigate} from 'react-router-dom'
import {hasToken} from '../../helpers'
import {ADMIN_PATH, PERMISSION} from '../../const'

import {useDispatch, useSelector, shallowEqual} from 'react-redux'
import {authActions} from '../../actions/auth.action'

import './App.scss'

// 참여자 웹앱의 로그인 뒤 화면 틀. 메인·크레딧·설정과 그 아래 화면이 모두 이 안에 들어간다
//  - 로그인하지 않았으면 로그인으로, 운영자 계정이면 운영자 화면으로 보낸다
function AppView(props) {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const {loginUserInfo} = useSelector((state) => {
    return state['auth.action']
  }, shallowEqual)

  React.useEffect(() => {
    if (!hasToken()) {
      navigate('/login', {replace: true})
      return
    }
    dispatch(authActions.getUserInfo())
  }, [])

  React.useEffect(() => {
    if (loginUserInfo && loginUserInfo.permissionId !== PERMISSION.MEMBER) {
      navigate(ADMIN_PATH, {replace: true})
    }
  }, [loginUserInfo])

  const isMember = loginUserInfo && loginUserInfo.permissionId === PERMISSION.MEMBER

  return (
    <div className="app_container app_frame flex_column">
      {isMember && <Outlet context={{loginUserInfo}} />}
    </div>
  )
}

export default AppView
