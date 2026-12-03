import React from 'react'
import {Button, Icon} from 'react-xg-ui'

import './NoticeDialog.scss'

const ICON = {
  warning: {id: 'warning', fill: '#d99e00'},
  success: {id: 'checkOn', fill: '#12895f'},
  info: {id: 'info', fill: '#12895f'},
}

// subText, onSub: 확인 아래에 보조 버튼을 하나 더 둘 때
function NoticeDialog({isShow, type = 'warning', title, desc, confirmText = '확인', onConfirm, subText, onSub}) {
  if (!isShow) return null

  const icon = ICON[type] || ICON.warning
  return (
    <div className="notice_dialog_container flex center">
      <div className="notice_dialog mobile_form flex_column">
        <div className={`dialog_icon flex center ${type}`}>
          <Icon id={icon.id} width={26} height={26} fill={icon.fill} />
        </div>
        <p className="dialog_title">{title}</p>
        {desc && <p className="dialog_desc">{desc}</p>}
        <Button type="primary" size="lg" viewType="mobile" onClick={onConfirm}>
          {confirmText}
        </Button>
        {subText && onSub && (
          <Button type="line" size="lg" viewType="mobile" className="btn_sub" onClick={onSub}>
            {subText}
          </Button>
        )}
      </div>
    </div>
  )
}

export default NoticeDialog
