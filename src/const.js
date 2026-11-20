import React from 'react'
import {Navigate} from 'react-router-dom'
import {
  LoginView,
  SignupView,
  KakaoConsentView,
  KakaoCallbackView,
  KakaoSignupView,
  AppView,
  MainView,
  CreditView,
  SettingsView,
  NoticeListView,
  NoticeDetailView,
  PasswordChangeView,
  TermsView,
  WithdrawView,
  AdminLoginView,
  AdminView,
  AdminMainView,
  AdminCreditView,
  AdminHouseholdView,
  AdminEventView,
  AdminAlarmView,
  AdminEtcView,
} from './pages'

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
//  - 참여자 웹앱 (로그인 전): /login, /signup, /kakao/consent, /kakao/callback, /kakao/signup
//  - 참여자 웹앱 (로그인 뒤): /, /credit, /settings, /settings/notices, /settings/notices/:noticeId,
//    /settings/password, /settings/terms, /settings/withdraw
//  - 운영자 시스템: /admin/login, /admin, /admin/credits, /admin/households, /admin/events, /admin/alarms, /admin/etc
export const routerData = [
  {
    // 참여자 웹앱의 로그인 뒤 화면 틀. 로그인하지 않았으면 /login, 운영자 계정이면 /admin 으로 보낸다
    path: '/',
    element: <AppView />,
    children: [
      {index: true, element: <MainView />},
      {path: 'credit', element: <CreditView />},
      {
        path: 'settings',
        children: [
          {index: true, element: <SettingsView />},
          {path: 'notices', element: <NoticeListView />},
          {path: 'notices/:noticeId', element: <NoticeDetailView />},
          {path: 'password', element: <PasswordChangeView />},
          {path: 'terms', element: <TermsView />},
          {path: 'withdraw', element: <WithdrawView />},
        ],
      },
    ],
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
        children: [
          {index: true, element: <AdminMainView />},
          {path: 'credits', element: <AdminCreditView />},
          {path: 'households', element: <AdminHouseholdView />},
          {path: 'events', element: <AdminEventView />},
          {path: 'alarms', element: <AdminAlarmView />},
          {path: 'etc', element: <AdminEtcView />},
        ],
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
