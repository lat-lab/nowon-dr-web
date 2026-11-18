import React from 'react'
import {useNavigate} from 'react-router-dom'
import {Button, Icon} from 'react-xg-ui'
import {hasToken, useLogout} from '../../helpers'
import {TabBar} from '../../components'
import {SITE_NAME, ADMIN_PATH, PERMISSION} from '../../const'

import {useDispatch, useSelector, shallowEqual} from 'react-redux'
import {authActions} from '../../actions/auth.action'

import './Home.scss'

// 참여자 홈 (REQ-02-01) 자리 화면. 메인 화면의 내용은 5단계에서 만든다
//  - 로그인하지 않았으면 로그인으로, 운영자 계정이면 운영자 화면으로 보낸다
function HomeView(props) {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const logout = useLogout('/login')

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
  const userName = loginUserInfo?.userName || ''

  return (
    <div className="app_container home_container flex_column">
      <div className="page_head flex center">{loginUserInfo?.siteName || SITE_NAME}</div>

      <div className="home_wrap mobile_form flex_column gap_12 flex_grow">
        {isMember && (
          <>
            <div className="user_card flex flex_vertical_center gap_14">
              <div className="avatar flex center">{userName.slice(0, 1)}</div>
              <div>
                <p className="user_name">
                  {loginUserInfo.dong}동 {loginUserInfo.ho}호 {userName}님
                </p>
                <p className="site_name">{loginUserInfo.siteName}</p>
              </div>
            </div>

            <div className="ready_card flex_column center gap_10">
              <div className="ready_icon flex center">
                <Icon id="home24" viewBox="0 0 24 24" width={26} height={26} fill="#12895f" />
              </div>
              <p className="ready_title">메인 화면은 준비 중입니다</p>
              <p className="ready_desc">
                절전 캠페인 현황과 수요전력, 크레딧 화면이 곧 열립니다.
              </p>
            </div>

            <Button type="line" size="lg" viewType="mobile" onClick={logout}>
              로그아웃
            </Button>
          </>
        )}
      </div>

      <TabBar selectedTabId="home" />
    </div>
  )
}

export default HomeView
