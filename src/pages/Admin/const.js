// 운영자 시스템 메뉴 (REQ-12-01 ~ REQ-17-01). 화면 내용은 6단계에서 만든다
//  - path: /admin 아래 경로 ('' 은 /admin)
export const adminMenuList = [
  {id: 'main', path: '', name: '메인', icon: 'dashboard24'},
  {id: 'credits', path: 'credits', name: '크레딧 관리', icon: 'cash'},
  {id: 'households', path: 'households', name: '참여자 관리', title: '참여자(거주자) 관리', icon: 'person'},
  {id: 'events', path: 'events', name: '이벤트 관리', icon: 'eventCheck'},
  {id: 'alarms', path: 'alarms', name: '알람 관리', icon: 'notification'},
  {id: 'etc', path: 'etc', name: '기타', icon: 'settings'},
]

// 권한 표시 이름
export const PERMISSION_NAME = {
  1: '시스템 통합 운영자',
  2: '건물에너지운영자',
}
