import React from 'react'
import {Icon} from 'react-xg-ui'

import './PageHead.scss'

// 참여자 웹앱 화면 머리줄: 가운데 제목, 왼쪽 뒤로(onBack), 오른쪽 닫기(onClose)
function PageHead({title, onBack, onClose}) {
  return (
    <div className="page_head flex center">
      {onBack && (
        <a className="btn_back" onClick={onBack}>
          <Icon id="arrowBack24" viewBox="0 0 24 24" width={24} height={24} fill="#16261e" />
        </a>
      )}
      {title}
      {onClose && (
        <a className="btn_close" onClick={onClose}>
          <Icon id="close24" viewBox="0 0 24 24" width={24} height={24} fill="#16261e" />
        </a>
      )}
    </div>
  )
}

export default PageHead
