import React from 'react'
import {map} from 'lodash-es'
import {useOutletContext} from 'react-router-dom'
import {Button, Input, Icon} from 'react-xg-ui'
import {formatNumber, formatDate, makePhoneNumber, getErrorInfo, LOAD_ERROR_MESSAGE} from '../../helpers'
import {AdminTable, AdminModal} from '../../components'

import {useDispatch, useSelector, shallowEqual} from 'react-redux'
import {adminActions} from '../../actions/admin.action'

import './AdminEtc.scss'

const TITLE_MAX = 100
const EMPTY_FORM = {noticeId: null, title: '', content: ''}

// 운영자 기타 (REQ-17-01): 건물 기본 정보, 문의, 공지사항(추가 / 수정 / 삭제), 로그아웃
function AdminEtcView(props) {
  const dispatch = useDispatch()
  const {logout} = useOutletContext()
  const titleRef = React.useRef(null)

  const {siteInfo} = useSelector((state) => {
    return state['admin.action']
  }, shallowEqual)

  const [notices, setNotices] = React.useState(null)
  const [loadError, setLoadError] = React.useState(null)
  // noticeId 가 있으면 수정
  const [form, setForm] = React.useState(EMPTY_FORM)
  const [formError, setFormError] = React.useState(null)
  const [formNotice, setFormNotice] = React.useState(null)
  const [deleteTarget, setDeleteTarget] = React.useState(null)
  const [deleteError, setDeleteError] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)

  const getNotices = () =>
    dispatch(adminActions.getNotices())
      .unwrap()
      .then((response) => {
        setNotices(response.data || [])
        setLoadError(null)
      })
      .catch(() => setLoadError(LOAD_ERROR_MESSAGE))

  React.useEffect(() => {
    dispatch(adminActions.getSiteInfo())
    getNotices()
  }, [])

  const focusTitle = () => {
    const input = titleRef.current && titleRef.current.querySelector('input')
    input && input.focus()
  }

  const addNotice = () => {
    setForm(EMPTY_FORM)
    setFormError(null)
    setFormNotice(null)
    focusTitle()
  }

  const editNotice = (noticeId) => {
    setFormError(null)
    setFormNotice(null)
    dispatch(adminActions.getNotice(noticeId))
      .unwrap()
      .then((response) => {
        const notice = response.data
        setForm({noticeId: notice.noticeId, title: notice.title || '', content: notice.content || ''})
        focusTitle()
      })
      .catch((e) => setFormError(getErrorInfo(e).message))
  }

  const saveNotice = () => {
    if (isLoading) return
    const title = form.title.trim()
    if (!title) {
      setFormError('제목을 입력해주세요.')
      return
    }
    if (title.length > TITLE_MAX) {
      setFormError(`제목은 ${TITLE_MAX}자까지 입력할 수 있습니다.`)
      return
    }
    if (!form.content.trim()) {
      setFormError('내용을 입력해주세요.')
      return
    }
    const isEdit = !!form.noticeId
    setIsLoading(true)
    setFormError(null)
    setFormNotice(null)
    dispatch(
      isEdit
        ? adminActions.putNotice({noticeId: form.noticeId, title, content: form.content})
        : adminActions.postNotice({title, content: form.content}),
    )
      .unwrap()
      .then(() => {
        setForm(EMPTY_FORM)
        setFormNotice(isEdit ? '공지사항을 수정했습니다.' : '공지사항을 등록했습니다.')
        getNotices()
      })
      .catch((e) => setFormError(getErrorInfo(e).message))
      .finally(() => setIsLoading(false))
  }

  const confirmDelete = () => {
    if (isLoading) return
    setIsLoading(true)
    setDeleteError(null)
    dispatch(adminActions.deleteNotice(deleteTarget.noticeId))
      .unwrap()
      .then(() => {
        if (form.noticeId === deleteTarget.noticeId) setForm(EMPTY_FORM)
        setDeleteTarget(null)
        setFormNotice(null)
        getNotices()
      })
      .catch((e) => setDeleteError(getErrorInfo(e).message))
      .finally(() => setIsLoading(false))
  }

  const managers = siteInfo?.managers || []
  const noticeCount = notices ? notices.length : 0

  return (
    <div className="admin_etc_container grid">
      <div className="flex_column gap_16">
        <div className="box shadow pad">
          <p className="sec">건물 기본 정보</p>
          <div className="kv">
            <span>건물명</span>
            <b>{siteInfo?.siteName || '-'}</b>
          </div>
          <div className="kv">
            <span>주소</span>
            <b>{siteInfo?.address || '-'}</b>
          </div>
          <div className="kv">
            <span>대상 세대</span>
            <b>{siteInfo ? `${formatNumber(siteInfo.householdCount, 0)}세대` : '-'}</b>
          </div>
          <div className="kv">
            <span>건물에너지운영자</span>
            <b>
              {managers.length
                ? map(managers, (manager, index) => (
                    <span className="manager" key={index}>
                      {manager.userName}
                      {manager.mobileNumber ? ` (${makePhoneNumber(manager.mobileNumber)})` : ''}
                    </span>
                  ))
                : '-'}
            </b>
          </div>
        </div>

        <div className="box shadow pad">
          <p className="sec">
            문의<small>시스템 통합 운영자</small>
          </p>
          <div className="kv">
            <span>담당</span>
            <b>{siteInfo?.inquiryName || '-'}</b>
          </div>
          <div className="kv">
            <span>연락처</span>
            <b>{siteInfo?.inquiryTel || '-'}</b>
          </div>
          <div className="kv">
            <span>이메일</span>
            <b>{siteInfo?.inquiryEmail || '-'}</b>
          </div>
        </div>

        <Button type="grey" size="lg" className="btn_logout" onClick={logout}>
          <Icon id="logout" width={20} height={20} fill="#5d5d5d" />
          로그아웃
        </Button>
      </div>

      <div className="flex_column gap_16 etc_right">
        <div className="box shadow table_box">
          <div className="sec_row flex flex_space_between flex_vertical_center">
            <p className="sec">공지사항 관리</p>
            <Button type="primary" size="md" className="btn_add" onClick={addNotice}>
              <Icon id="add" width={20} height={20} fill="#ffffff" />
              공지 추가
            </Button>
          </div>
          <AdminTable
            headers={[
              {key: 'no', title: '번호', width: 70, render: (row, index) => noticeCount - index},
              {key: 'title', title: '제목', align: 'left'},
              {key: 'createdDate', title: '등록일', width: 120, render: (row) => formatDate(row.createdDate)},
              {
                key: 'manage',
                title: '관리',
                width: 190,
                render: (row) => (
                  <div className="flex flex_horizontal_center gap_6">
                    <Button type="line" size="md" className="btn_row" onClick={() => editNotice(row.noticeId)}>
                      <Icon id="edit" width={16} height={16} fill="#5d5d5d" />
                      수정
                    </Button>
                    <Button
                      type="line"
                      size="md"
                      className="btn_row"
                      onClick={() => {
                        setDeleteError(null)
                        setDeleteTarget(row)
                      }}>
                      <Icon id="delete" width={16} height={16} fill="#5d5d5d" />
                      삭제
                    </Button>
                  </div>
                ),
              },
            ]}
            rows={notices}
            rowKey="noticeId"
            selectedKey={form.noticeId || undefined}
            emptyText="등록된 공지사항이 없습니다."
            error={loadError}
          />
        </div>

        <div className="box shadow pad notice_form">
          <p className="sec">
            공지사항 작성 / 수정<small>{form.noticeId ? '선택한 공지를 수정합니다' : '새 공지를 작성합니다'}</small>
          </p>
          <div className="flex_column gap_12 mform">
            <div ref={titleRef}>
              <p className="mlbl">제목</p>
              <Input
                id="noticeTitle"
                size="lg"
                placeholder="제목을 입력하세요."
                value={form.title}
                onChange={({value}) => setForm((state) => ({...state, title: value || ''}))}
              />
            </div>
            <div>
              <p className="mlbl">내용</p>
              <textarea
                id="noticeContent"
                className="content_input"
                placeholder="내용을 입력하세요."
                value={form.content}
                onChange={(e) => setForm((state) => ({...state, content: e.target.value}))}
              />
            </div>
            {formError && <span className="is_error_alert">{formError}</span>}
            {formNotice && <span className="is_notice_alert done">{formNotice}</span>}
            <div className="flex flex_horizontal_end gap_8">
              <Button type="line" size="md" className="btn_form" onClick={addNotice}>
                취소
              </Button>
              <Button type="primary" size="md" className="btn_form" onClick={saveNotice}>
                저장
              </Button>
            </div>
          </div>
        </div>
      </div>

      <AdminModal
        isShow={!!deleteTarget}
        title="공지사항 삭제"
        width={420}
        error={deleteError}
        onConfirm={confirmDelete}
        onClose={() => !isLoading && setDeleteTarget(null)}>
        {deleteTarget && (
          <p className="ask">
            <b>{deleteTarget.title}</b> 공지를 삭제할까요?
            <small>삭제하면 참여자 화면의 공지사항에서도 사라집니다.</small>
          </p>
        )}
      </AdminModal>
    </div>
  )
}

export default AdminEtcView
