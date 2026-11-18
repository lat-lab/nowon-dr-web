import React from 'react'
import {useOutletContext} from 'react-router-dom'
import {Icon} from 'react-xg-ui'

// 운영자 화면 본문 자리. 각 메뉴의 내용은 6단계에서 만든다
function AdminReadyView(props) {
  const {currentMenu} = useOutletContext()
  const is24 = /24$/.test(currentMenu.icon)

  return (
    <div className="box shadow admin_ready flex_column center gap_12">
      <div className="ready_icon flex center">
        <Icon
          id={currentMenu.icon}
          {...(is24 && {viewBox: '0 0 24 24'})}
          width={28}
          height={28}
          fill="#12895f"
        />
      </div>
      <p className="ready_title">{currentMenu.title || currentMenu.name} 화면은 준비 중입니다</p>
      <p className="ready_desc">운영자 화면의 내용은 순서대로 열립니다.</p>
    </div>
  )
}

export default AdminReadyView
