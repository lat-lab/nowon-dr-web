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
  AdminResidentView,
  AdminEventView,
  AdminAlarmView,
  AdminEtcView,
} from './pages'

// 로그인 뒤에는 서버가 준 건물명을 쓴다
export const SITE_NAME = '노원에너지제로주택'
export const SERVICE_NAME = 'Community DR'
export const COPYRIGHT = 'Copyright (C) 2026 (주)라스트애플트리. All rights reserved.'

export const ADMIN_PATH = '/admin'

// 서버의 permission.p_id
export const PERMISSION = {
  SYSTEM_ADMIN: 1,
  BUILDING_ADMIN: 2,
  MEMBER: 3,
}

// 서버의 statusCode. 참여자 화면은 승인된 계정만 쓸 수 있다
export const USER_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
}

export const routerData = [
  {
    // 가입 확인 중·반려 계정에는 아래 화면 대신 확인 중 화면만 보여준다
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
          {path: 'terms', element: <Navigate to="/settings/terms/service" replace />},
          {path: 'terms/:termsPath', element: <TermsView />},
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
    // 로그인 없이 여는 약관 보기
    path: 'terms/:termsPath',
    element: <TermsView isPublic />,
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
        element: <AdminView />,
        children: [
          {index: true, element: <AdminMainView />},
          {path: 'credits', element: <AdminCreditView />},
          {path: 'households', element: <AdminHouseholdView />},
          {path: 'residents', element: <AdminResidentView />},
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
