import React from 'react'
import {map} from 'lodash-es'
import {useNavigate} from 'react-router-dom'
import {Icon} from 'react-xg-ui'
import {formatDate} from '../../helpers'
import {PageHead} from '../../components'

import {useDispatch, useSelector, shallowEqual} from 'react-redux'
import {noticeActions} from '../../actions/notice.action'

import './Notice.scss'

// 공지사항 목록 (REQ-02-03)
function NoticeListView(props) {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const {noticeList} = useSelector((state) => {
    return state['notice.action']
  }, shallowEqual)

  React.useEffect(() => {
    dispatch(noticeActions.getNotices())
  }, [])

  return (
    <>
      <PageHead title="공지사항" onBack={() => navigate('/settings')} />

      <div className="app_body notice_container flex_column gap_12 flex_grow">
        {noticeList && noticeList.length === 0 ? (
          <div className="card empty_text">등록된 공지사항이 없습니다.</div>
        ) : (
          <div className="card list_card">
            {map(noticeList, (notice) => (
              <a
                className="list_row notice_row flex flex_vertical_center"
                key={notice.noticeId}
                onClick={() => navigate(`/settings/notices/${notice.noticeId}`)}>
                <div className="flex_grow">
                  <div className="flex flex_vertical_center gap_6">
                    <span className="notice_title">{notice.title}</span>
                    {notice.isNew && <span className="badge new">NEW</span>}
                  </div>
                  <p className="lbl">{formatDate(notice.createdDate)}</p>
                </div>
                <Icon id="arrowRight" width={20} height={20} fill="#7b8a82" />
              </a>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

export default NoticeListView
