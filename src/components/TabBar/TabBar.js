import React from 'react'
import classNames from 'classnames'
import {map} from 'lodash-es'
import {Icon} from 'react-xg-ui'

import './TabBar.scss'

const TAB_LIST = [
  {id: 'home', name: '홈', icon: 'home24'},
  {id: 'credit', name: '크레딧', icon: 'cash'},
  {id: 'settings', name: '설정', icon: 'settings'},
]

// 참여자 웹앱 아래 탭바 (홈·크레딧·설정). 화면 이동은 5단계에서 연결한다
function TabBar({selectedTabId = 'home', onChange}) {
  return (
    <div className="tab_bar">
      {map(TAB_LIST, (tab) => {
        const isOn = tab.id === selectedTabId
        const is24 = /24$/.test(tab.icon)
        return (
          <a
            key={tab.id}
            className={classNames('tab_item flex_column', {on: isOn})}
            onClick={() => onChange && onChange(tab.id)}>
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
