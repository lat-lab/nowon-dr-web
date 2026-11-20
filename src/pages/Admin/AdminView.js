import React from 'react'
import classNames from 'classnames'
import {find, map} from 'lodash-es'
import {Outlet, useLocation, useNavigate} from 'react-router-dom'
import {Button, Icon} from 'react-xg-ui'
import {hasToken, useLogout} from '../../helpers'
import {SERVICE_NAME, SITE_NAME, ADMIN_PATH, PERMISSION} from '../../const'
import {adminMenuList, PERMISSION_NAME} from './const'

import {useDispatch, useSelector, shallowEqual} from 'react-redux'
import {authActions} from '../../actions/auth.action'

import './Admin.scss'

// 운영자 시스템 틀: 위 머리줄(서비스명 + 건물명, 로그인 사용자) + 왼쪽 메뉴 + 본문(Outlet)
//  - 로그인하지 않았으면 운영자 로그인으로, 참여자 계정이면 로그아웃시키고 참여자 로그인으로 보낸다
function AdminView(props) {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()
  const logout = useLogout(`${ADMIN_PATH}/login`)
  const logoutMember = useLogout('/login')

  // 화면 제목 줄의 오른쪽 자리 (화면마다 안내 문구나 버튼을 넣는다. TitleRight 로 채운다)
  const [titleRightEl, setTitleRightEl] = React.useState(null)

  const {loginUserInfo} = useSelector((state) => {
    return state['auth.action']
  }, shallowEqual)

  React.useEffect(() => {
    if (!hasToken()) {
      navigate(`${ADMIN_PATH}/login`, {replace: true})
      return
    }
    dispatch(authActions.getUserInfo())
  }, [])

  React.useEffect(() => {
    if (loginUserInfo && loginUserInfo.permissionId === PERMISSION.MEMBER) {
      logoutMember()
    }
  }, [loginUserInfo])

  // 현재 경로에 해당하는 메뉴
  const currentPath = location.pathname.replace(ADMIN_PATH, '').replace(/^\//, '').split('/')[0]
  const currentMenu = find(adminMenuList, {path: currentPath}) || adminMenuList[0]
  const pageTitle = currentMenu.title || currentMenu.name

  const isAdmin = loginUserInfo && loginUserInfo.permissionId !== PERMISSION.MEMBER

  return (
    <div className="admin_container admin_frame_container">
      <div className="admin_header flex flex_space_between flex_vertical_center">
        <div className="logo">
          <span className="service">{SERVICE_NAME}</span>
          {loginUserInfo?.siteName || SITE_NAME}
        </div>
        {isAdmin && (
          <Button type="user" size="md" onClick={logout}>
            <div className="flex flex_vertical_center">
              <span>
                {/* 서버의 permissionName 은 코드 이름(BUILDING_ADMIN)이라 화면 이름은 권한 번호로 정한다 */}
                {PERMISSION_NAME[loginUserInfo.permissionId] || loginUserInfo.permissionName || ''}{' '}
                <b>{loginUserInfo.userName}</b>님
              </span>
              <Icon id="logout" width={20} height={20} fill="#5d5d5d" />
            </div>
          </Button>
        )}
      </div>

      <div className="admin_wrap">
        <div className="admin_menu flex_column">
          {map(adminMenuList, (menu) => {
            const isOn = menu.id === currentMenu.id
            const is24 = /24$/.test(menu.icon)
            return (
              <a
                key={menu.id}
                className={classNames('menu_item flex flex_vertical_center', {on: isOn})}
                onClick={() => navigate(menu.path ? `${ADMIN_PATH}/${menu.path}` : ADMIN_PATH)}>
                <Icon
                  id={menu.icon}
                  {...(is24 && {viewBox: '0 0 24 24'})}
                  width={20}
                  height={20}
                  fill={isOn ? '#ffffff' : 'rgba(255,255,255,.8)'}
                />
                {menu.name}
              </a>
            )
          })}
        </div>

        <div className="admin_main flex_column">
          <div className="flex flex_space_between flex_vertical_end">
            <div>
              <p className="path">
                {SERVICE_NAME} › {pageTitle}
              </p>
              <h2 className="page_title">{pageTitle}</h2>
            </div>
            <div className="title_right" ref={setTitleRightEl} />
          </div>
          {isAdmin && <Outlet context={{currentMenu, loginUserInfo, titleRightEl, logout}} />}
        </div>
      </div>
    </div>
  )
}

export default AdminView
