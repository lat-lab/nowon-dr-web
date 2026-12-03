// 운영자 시스템 메뉴 (REQ-12-01 ~ REQ-17-01). path 는 /admin 아래 경로
export const adminMenuList = [
  {id: 'main', path: '', name: '메인', icon: 'dashboard24'},
  {id: 'credits', path: 'credits', name: '크레딧 관리', icon: 'cash'},
  {id: 'households', path: 'households', name: '참여자 관리', title: '참여자(가입자) 관리', icon: 'person'},
  {id: 'residents', path: 'residents', name: '사전 등록 명단', icon: 'personAdd'},
  {id: 'events', path: 'events', name: '이벤트 관리', icon: 'eventCheck'},
  {id: 'alarms', path: 'alarms', name: '알람 관리', icon: 'notification'},
  {id: 'etc', path: 'etc', name: '기타', icon: 'settings'},
]

export const PERMISSION_NAME = {
  1: '시스템 통합 운영자',
  2: '건물에너지운영자',
}
