import React from 'react'
import {Icon} from 'react-xg-ui'

import './PageHead.scss'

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
