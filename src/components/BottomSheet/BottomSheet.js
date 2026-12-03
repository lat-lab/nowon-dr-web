import React from 'react'
import {Icon} from 'react-xg-ui'

import './BottomSheet.scss'

function BottomSheet({isShow, title, desc, onClose, children}) {
  if (!isShow) return null

  return (
    <div className="bottom_sheet_container" onClick={onClose}>
      <div className="bottom_sheet mobile_form" onClick={(e) => e.stopPropagation()}>
        <div className="sheet_head flex flex_space_between flex_vertical_center">
          <p className="sheet_title">{title}</p>
          <a className="btn_close" onClick={onClose}>
            <Icon id="close24" viewBox="0 0 24 24" width={26} height={26} fill="#16261e" />
          </a>
        </div>
        {desc && <p className="sheet_desc">{desc}</p>}
        {children}
      </div>
    </div>
  )
}

export default BottomSheet
