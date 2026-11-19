import React from 'react'
import classNames from 'classnames'
import {map} from 'lodash-es'
import {useNavigate} from 'react-router-dom'
import {Icon} from 'react-xg-ui'

import './TabBar.scss'

const TAB_LIST = [
  {id: 'home', name: '홈', icon: 'home24', path: '/'},
  {id: 'credit', name: '크레딧', icon: 'cash', path: '/credit'},
  {id: 'settings', name: '설정', icon: 'settings', path: '/settings'},
]

// 참여자 웹앱 아래 탭바 (홈·크레딧·설정). 누르면 해당 화면으로 이동한다
function TabBar({selectedTabId = 'home'}) {
  const navigate = useNavigate()

  return (
    <div className="tab_bar">
      {map(TAB_LIST, (tab) => {
        const isOn = tab.id === selectedTabId
        const is24 = /24$/.test(tab.icon)
        return (
          <a
            key={tab.id}
            id={`tab_${tab.id}`}
            className={classNames('tab_item flex_column', {on: isOn})}
            onClick={() => !isOn && navigate(tab.path)}>
            <span className="pill flex center">
              <Icon
                id={tab.icon}
                {...(is24 && {viewBox: '0 0 24 24'})}
                width={22}
                height={22}
                fill={isOn ? '#12895f' : '#7b8a82'}
              />
            </span>
            {tab.name}
          </a>
        )
      })}
    </div>
  )
}

export default TabBar
