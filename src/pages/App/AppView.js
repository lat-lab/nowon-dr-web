import React from 'react'
import {Outlet, useNavigate} from 'react-router-dom'
import {hasToken} from '../../helpers'
import {ADMIN_PATH, PERMISSION, USER_STATUS} from '../../const'
import {PendingView} from '../Pending'

import {useDispatch, useSelector, shallowEqual} from 'react-redux'
import {authActions} from '../../actions/auth.action'

import './App.scss'

// 참여자 웹앱의 로그인 뒤 화면 틀
// 가입 확인 중·반려 계정은 참여자 화면 API(/app/**)가 막혀 있어 확인 중 화면만 보여준다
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
  const isWaiting =
    isMember &&
    (loginUserInfo.statusCode === USER_STATUS.PENDING || loginUserInfo.statusCode === USER_STATUS.REJECTED)

  return (
    <div className="app_container app_frame flex_column">
      {isMember &&
        (isWaiting ? <PendingView loginUserInfo={loginUserInfo} /> : <Outlet context={{loginUserInfo}} />)}
    </div>
  )
}

export default AppView
