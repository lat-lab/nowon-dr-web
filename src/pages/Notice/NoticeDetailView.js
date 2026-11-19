import React from 'react'
import {useNavigate, useParams} from 'react-router-dom'
import {Button} from 'react-xg-ui'
import {formatDate, getErrorInfo} from '../../helpers'
import {PageHead, NoticeDialog} from '../../components'

import {useDispatch} from 'react-redux'
import {noticeActions} from '../../actions/notice.action'

import './Notice.scss'

// 공지사항 내용 (REQ-02-03)
function NoticeDetailView(props) {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const {noticeId} = useParams()

  const [notice, setNotice] = React.useState(null)
  const [dialog, setDialog] = React.useState(null)

  const goList = () => navigate('/settings/notices')

  React.useEffect(() => {
    dispatch(noticeActions.getNotice(noticeId))
      .unwrap()
      .then((response) => setNotice(response.data))
      .catch((e) => {
        const {message} = getErrorInfo(e, '공지사항을 불러오지 못했습니다.')
        setDialog({type: 'warning', title: message, onConfirm: goList})
      })
  }, [noticeId])

  return (
    <>
      <PageHead title="공지사항" onBack={goList} />

      <div className="app_body notice_container mobile_form flex_column gap_12 flex_grow">
        {notice && (
          <div className="card notice_detail">
            <p className="detail_title">{notice.title}</p>
            <p className="lbl">{formatDate(notice.createdDate)}</p>
            <div className="detail_content">{notice.content}</div>
          </div>
        )}
        <Button type="line" size="lg" viewType="mobile" onClick={goList}>
          목록
        </Button>
      </div>

      <NoticeDialog isShow={!!dialog} {...dialog} />
    </>
  )
}

export default NoticeDetailView
