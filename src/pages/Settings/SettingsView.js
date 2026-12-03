import React from 'react'
import {map} from 'lodash-es'
import {useNavigate} from 'react-router-dom'
import {Button, Icon, Switch} from 'react-xg-ui'
import {useLogout, useTermsLinks, getErrorInfo} from '../../helpers'
import {PageHead, TabBar, NoticeDialog} from '../../components'

import {useDispatch, useSelector, shallowEqual} from 'react-redux'
import {settingsActions} from '../../actions/settings.action'

import './Settings.scss'

const PRIMARY = '#12895f'
// 카카오로 가입한 계정은 비밀번호가 없다
const LOGIN_TYPE_KAKAO = 'KAKAO'

// 설정 (REQ-02-03)
function SettingsView(props) {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const logout = useLogout('/login')

  const {settings} = useSelector((state) => {
    return state['settings.action']
  }, shallowEqual)

  const {termsLinks} = useTermsLinks()

  const [notiUseFlag, setNotiUseFlag] = React.useState(false)
  const [dialog, setDialog] = React.useState(null)

  React.useEffect(() => {
    dispatch(settingsActions.getSettings())
  }, [])

  React.useEffect(() => {
    if (settings) setNotiUseFlag(!!settings.notiUseFlag)
  }, [settings])

  const changeNotification = (checked) => {
    setNotiUseFlag(checked)
    dispatch(settingsActions.putNotification(checked))
      .unwrap()
      .catch((e) => {
        setNotiUseFlag(!checked)
        const {message} = getErrorInfo(e, '알림 설정을 바꾸지 못했습니다. 잠시 후 다시 시도해주세요.')
        setDialog({type: 'warning', title: message, onConfirm: () => setDialog(null)})
      })
  }

  const menuList = [
    {id: 'notices', name: '공지사항', path: '/settings/notices'},
    {id: 'password', name: '비밀번호 변경', path: '/settings/password', isHide: settings?.loginTypeCode === LOGIN_TYPE_KAKAO},
    ...map(termsLinks, (item) => ({id: `terms_${item.path}`, name: item.name, path: `/settings/terms/${item.path}`})),
    {id: 'withdraw', name: '회원 탈퇴', path: '/settings/withdraw'},
  ].filter((menu) => !menu.isHide)

  const userName = settings?.userName || ''

  return (
    <>
      <PageHead title="설정" />

      <div className="app_body settings_container mobile_form flex_column gap_12 flex_grow">
        <div className="card user_card flex flex_vertical_center gap_14">
          <div className="avatar flex center">{userName.slice(0, 1)}</div>
          <div>
            <p className="user_name" id="settings_user">
              {settings ? `${settings.dong}동 ${settings.ho}호 ${userName}님` : ''}
            </p>
            <p className="lbl">{settings?.siteName}</p>
          </div>
        </div>

        <p className="section_title">알림 설정</p>
        <div className="card flex flex_vertical_center gap_12">
          <div className="icbox flex center">
            <Icon id="notification" width={22} height={22} fill={PRIMARY} />
          </div>
          <p className="menu_name flex_grow">알림 설정</p>
          <Switch
            id="notiUseFlag"
            size="md"
            checked={notiUseFlag}
            onChange={(e) => changeNotification(e.target.checked)}
          />
        </div>

        <p className="section_title">기타 설정</p>
        <div className="card list_card menu_list">
          {map(menuList, (menu) => (
            <a
              className="list_row flex flex_vertical_center"
              key={menu.id}
              id={`menu_${menu.id}`}
              onClick={() => navigate(menu.path)}>
              <p className="menu_name flex_grow">{menu.name}</p>
              <Icon id="arrowRight" width={20} height={20} fill="#7b8a82" />
            </a>
          ))}
          <div className="list_row flex flex_vertical_center">
            <div className="flex_grow">
              <p className="menu_name">서비스 문의</p>
              {settings?.inquiryName && <p className="lbl">{settings.inquiryName}</p>}
            </div>
            {settings?.inquiryTel && (
              <a className="inquiry_tel" href={`tel:${settings.inquiryTel}`}>
                {settings.inquiryTel}
              </a>
            )}
          </div>
        </div>

        <Button type="line" size="lg" viewType="mobile" onClick={logout}>
          로그아웃
        </Button>
      </div>

      <TabBar selectedTabId="settings" />
      <NoticeDialog isShow={!!dialog} {...dialog} />
    </>
  )
}

export default SettingsView
