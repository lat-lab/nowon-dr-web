import React from 'react'
import {Navigate} from 'react-router-dom'
import {LoginView, SignupView, AdminLoginView} from './pages'

// 노원에너지제로주택 사이트 고정 (db/init 의 기초 데이터와 같은 값을 2단계에서 연결한다)
export const SITE_NAME = '노원에너지제로주택'
export const SERVICE_NAME = 'Community DR'
export const COPYRIGHT = 'Copyright (C) 2026 (주)라스트애플트리. All rights reserved.'

// 운영자 시스템 경로 접두어
export const ADMIN_PATH = '/admin'

// 라우팅 정의
//  - 참여자 웹앱: /login, /signup, (2단계 이후) /, /credit, /settings ...
//  - 운영자 시스템: /admin/login, (6단계) /admin/main, /admin/credit ...
export const routerData = [
  {
    path: '/',
    element: <Navigate to="/login" replace />,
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
    path: 'admin',
    children: [
      {
        path: '',
        element: <Navigate to={`${ADMIN_PATH}/login`} replace />,
      },
      {
        path: 'login',
        element: <AdminLoginView />,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/login" replace />,
  },
]
