import React from 'react'
import {Button} from 'react-xg-ui'
import {formatWon, formatDate, getErrorInfo, LOAD_ERROR_MESSAGE} from '../../helpers'
import {StatCard, AdminTable, Pagination, StatusBadge, AdminModal} from '../../components'
import {TitleRight} from '../Admin'

import {useDispatch} from 'react-redux'
import {adminActions} from '../../actions/admin.action'

import './AdminCredit.scss'

const HISTORY_LIMIT = 10

// 정산 예정 표의 최대 높이 (제목 줄 + 6줄)
const SETTLING_MAX_HEIGHT = 36 + 44 * 6

const STATUS_KIND = {SETTLING: 'wait', WAITING: 'ing', PAID: 'done'}

const dongHo = (row) => (row.dong ? `${row.dong}동 ${row.ho}호` : '-')

// 운영자 크레딧 관리 (REQ-13-01): 정산 예정(정산 중)과 적립 내역(확정), 지급 처리
//  - 크레딧은 세대 단위로 쌓인다. 이름은 크레딧의 계기가 된 사람(가입한 사람, 참여하기를 누른 사람)이다
function AdminCreditView(props) {
  const dispatch = useDispatch()

  const [data, setData] = React.useState(null)
  const [page, setPage] = React.useState(0)
  const [loadError, setLoadError] = React.useState(null)
  // 확인 창: {type: 'pay', credit} 또는 {type: 'confirm'}
  const [modal, setModal] = React.useState(null)
  const [modalError, setModalError] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)

  const getCredits = (nextPage = page) =>
    dispatch(adminActions.getCredits({page: nextPage, limit: HISTORY_LIMIT}))
      .unwrap()
      .then((response) => {
        setData(response.data)
        setPage(nextPage)
        setLoadError(null)
      })
      .catch(() => setLoadError(LOAD_ERROR_MESSAGE))

  React.useEffect(() => {
    getCredits(0)
  }, [])

  const settling = data?.settling || []
  const history = data?.history || {result: [], total: 0}

  const openModal = (nextModal) => {
    setModalError(null)
    setModal(nextModal)
  }
  const closeModal = () => {
    if (isLoading) return
    setModal(null)
  }

  const submit = (action) => {
    if (isLoading) return
    setIsLoading(true)
    setModalError(null)
    dispatch(action)
      .unwrap()
      .then(() => {
        setModal(null)
        getCredits(page)
      })
      .catch((e) => setModalError(getErrorInfo(e).message))
      .finally(() => setIsLoading(false))
  }

  const headers = [
    {key: 'creditDate', title: '일자', render: (row) => formatDate(row.creditDate)},
    {key: 'creditTypeName', title: '구분'},
    {key: 'eventId', title: '차수', render: (row) => (row.eventId ? `${row.eventId}차` : '-')},
    {key: 'userName', title: '이름'},
    {key: 'dongHo', title: '동·호수', render: dongHo},
    {key: 'creditAmount', title: '크레딧', align: 'right', render: (row) => `${formatWon(row.creditAmount)}원`},
    {
      key: 'creditStatusName',
      title: '지급 상태',
      render: (row) => (
        <StatusBadge kind={STATUS_KIND[row.creditStatusCode] || 'off'}>{row.creditStatusName}</StatusBadge>
      ),
    },
    {
      key: 'pay',
      title: '지급 처리',
      render: (row) =>
        row.creditStatusCode === 'WAITING' ? (
          <Button type="line" size="md" className="btn_row" onClick={() => openModal({type: 'pay', credit: row})}>
            지급 처리
          </Button>
        ) : (
          '-'
        ),
    },
  ]

  const settlingAmount = settling.reduce((sum, row) => sum + (row.creditAmount || 0), 0)
  const payCredit = modal?.type === 'pay' ? modal.credit : null

  return (
    <div className="admin_credit_container flex_column gap_16">
      <TitleRight>크레딧 지급: LAT → 관리사무소(관리비 차감) → 참여자 ※ 차감이 어려운 경우 계좌 입금</TitleRight>

      <div className="grid credit_cards">
        <StatCard
          title="보유 예산 크레딧"
          value={formatWon(data?.budgetCredit)}
          unit="원"
          hint={data?.remainingBudget !== null && data?.remainingBudget !== undefined ? `남은 예산 ${formatWon(data.remainingBudget)}원` : null}
        />
        <StatCard title="누적 지급 크레딧" value={formatWon(data?.paidAmount)} unit="원" />
        <StatCard title="지급 대기 크레딧" value={formatWon(data?.waitingAmount)} unit="원" hint="확정됐고 아직 지급 전" />
        <StatCard title="정산 예정 크레딧" value={formatWon(data?.settlingAmount)} unit="원" dark />
      </div>

      <div className="box shadow table_box">
        <div className="sec_row flex flex_space_between flex_vertical_center">
          <p className="sec">
            정산 예정<small>정산 중인 크레딧</small>
          </p>
          <Button
            type="line"
            size="md"
            className="btn_row"
            disabled={settling.length === 0}
            onClick={() => openModal({type: 'confirm'})}>
            정산 확정
          </Button>
        </div>
        <AdminTable
          headers={headers}
          rows={data ? settling : null}
          rowKey="creditId"
          maxHeight={SETTLING_MAX_HEIGHT}
          emptyText="정산 중인 크레딧이 없습니다."
          error={loadError}
        />
      </div>

      <div className="box shadow table_box">
        <p className="sec">
          적립 내역<small>확정된 크레딧</small>
        </p>
        <AdminTable
          headers={headers}
          rows={data ? history.result : null}
          rowKey="creditId"
          emptyText="적립 내역이 없습니다."
          error={loadError}
        />
        <Pagination page={page} total={history.total} limit={HISTORY_LIMIT} onChange={getCredits} />
      </div>

      <AdminModal
        isShow={!!payCredit}
        title="지급 처리"
        error={modalError}
        onConfirm={() => submit(adminActions.putCreditPay(payCredit.creditId))}
        onClose={closeModal}>
        {payCredit && (
          <>
            <div className="note">
              <div className="kv">
                <span>세대 (이름)</span>
                <b>
                  {payCredit.userName}
                  {payCredit.dong ? ` (${dongHo(payCredit)})` : ''}
                </b>
              </div>
              <div className="kv">
                <span>구분</span>
                <b>
                  {payCredit.creditTypeName} · {formatDate(payCredit.creditDate)}
                </b>
              </div>
              <div className="kv">
                <span>크레딧</span>
                <b>{formatWon(payCredit.creditAmount)}원</b>
              </div>
            </div>
            <p className="ask">
              이 크레딧을 지급 완료로 처리할까요?
              <small>관리비 차감 또는 입금을 마친 뒤 처리해 주세요.</small>
            </p>
          </>
        )}
      </AdminModal>

      <AdminModal
        isShow={modal?.type === 'confirm'}
        title="정산 확정"
        error={modalError}
        onConfirm={() => submit(adminActions.putCreditConfirm())}
        onClose={closeModal}>
        <p className="ask">
          정산 중인 크레딧 {settling.length}건 {formatWon(settlingAmount)}원을 확정할까요?
          <small>확정하면 지급 대기로 바뀝니다.</small>
        </p>
      </AdminModal>
    </div>
  )
}

export default AdminCreditView
