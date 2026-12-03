import React from 'react'
import {Modal} from 'react-xg-ui'

// Modal 은 닫힐 때 바탕(dimm)을 직접 걷어내므로, 닫혀 있을 때도 항상 그려 둔다
function AdminModal({isShow, title, width = 460, buttonList = ['confirm', 'cancel'], onConfirm, onClose, error, children}) {
  const whenShown = (fn) => () => {
    if (isShow && fn) fn()
  }

  return (
    <Modal
      isShow={!!isShow}
      isShowDimm
      title={title}
      locale="ko"
      style={{width}}
      buttonList={buttonList}
      confirm={whenShown(onConfirm)}
      close={whenShown(onClose)}>
      <div className="mform">
        {isShow && children}
        {isShow && error && <span className="is_error_alert">{error}</span>}
      </div>
    </Modal>
  )
}

export default AdminModal
