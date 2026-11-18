import React from 'react'
import {createBrowserRouter, RouterProvider} from 'react-router-dom'
import {routerData} from './const'

// 참여자 웹앱(모바일)과 운영자 시스템(PC, /admin 아래)을 한 프로젝트에서 라우팅한다
export default function App(props) {
  const router = createBrowserRouter(routerData)
  return <RouterProvider router={router} />
}
