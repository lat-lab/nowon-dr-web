import React from 'react'
import {Navigate} from 'react-router-dom'
import {map} from 'lodash-es'
import {
  LoginView,
  SignupView,
  KakaoConsentView,
  KakaoCallbackView,
  KakaoSignupView,
  HomeView,
  AdminLoginView,
  AdminView,
  AdminReadyView,
} from './pages'
import {adminMenuList} from './pages/Admin/const'

// 노원에너지제로주택 한 곳만 쓴다 (로그인 뒤에는 서버가 준 건물명을 쓴다)
export const SITE_NAME = '노원에너지제로주택'
export const SERVICE_NAME = 'Community DR'
export const COPYRIGHT = 'Copyright (C) 2026 (주)라스트애플트리. All rights reserved.'

// 운영자 시스템 경로 접두어
export const ADMIN_PATH = '/admin'

// 권한 번호 (서버의 permission.p_id)
export const PERMISSION = {
  SYSTEM_ADMIN: 1, // 시스템 통합 운영자
  BUILDING_ADMIN: 2, // 건물에너지운영자
  MEMBER: 3, // 참여자(세대주)
}

// 라우팅 정의
//  - 참여자 웹앱: /, /login, /signup, /kakao/consent, /kakao/callback, /kakao/signup
//  - 운영자 시스템: /admin/login, /admin, /admin/credits, /admin/households, /admin/events, /admin/alarms, /admin/etc
export const routerData = [
  {
    path: '/',
    element: <HomeView />,
  },
  {
    path: 'login',
    element: <LoginView />,
  },
  {
    path: 'signup',
    element: <SignupView />,
  },
  {
    path: 'kakao',
    children: [
      {
        path: 'consent',
        element: <KakaoConsentView />,
      },
      {
        path: 'callback',
        element: <KakaoCallbackView />,
      },
      {
        path: 'signup',
        element: <KakaoSignupView />,
      },
    ],
  },
  {
    path: 'admin',
    children: [
      {
        path: 'login',
        element: <AdminLoginView />,
      },
      {
        // 운영자 틀(머리줄 + 메뉴) 안에 메뉴별 본문이 들어간다
        element: <AdminView />,
        children: map(adminMenuList, (menu) =>
          menu.path
            ? {path: menu.path, element: <AdminReadyView />}
            : {index: true, element: <AdminReadyView />},
        ),
      },
      {
        path: '*',
        element: <Navigate to={ADMIN_PATH} replace />,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]
