import React from 'react'
import moment from 'moment'
import {map} from 'lodash-es'
import {Button, Select, Icon, DurationDatepicker} from 'react-xg-ui'
import {formatNumber, formatDate, formatTime, LOAD_ERROR_MESSAGE} from '../../helpers'
import {AdminTable, Pagination} from '../../components'

import {useDispatch, useSelector, shallowEqual} from 'react-redux'
import {adminActions} from '../../actions/admin.action'

import './AdminAlarm.scss'

const LIMIT = 10

const ALL_TYPE = {name: '알람 유형: 전체', value: ''}
const ALL_CHANNEL = {name: '발송 채널: 전체', value: ''}

const dateTime = (value) => (value ? `${formatDate(value)} ${formatTime(value)}` : '-')

// 운영자 알람 관리 (REQ-16-01): 이벤트 알람 발송 이력
function AdminAlarmView(props) {
  const dispatch = useDispatch()

  const {alarmOptions} = useSelector((state) => {
    return state['admin.action']
  }, shallowEqual)

  const [startDate, setStartDate] = React.useState(moment().subtract(1, 'month').startOf('day').toDate())
  const [endDate, setEndDate] = React.useState(moment().startOf('day').toDate())
  const [alarmType, setAlarmType] = React.useState(ALL_TYPE)
  const [channel, setChannel] = React.useState(ALL_CHANNEL)
  // "조회"를 눌러 적용된 조회 조건
  const [applied, setApplied] = React.useState(null)

  const [data, setData] = React.useState(null)
  const [page, setPage] = React.useState(0)
  const [loadError, setLoadError] = React.useState(null)

  const currentCondition = () => ({
    from: startDate ? moment(startDate).format('YYYY-MM-DD') : undefined,
    to: endDate ? moment(endDate).format('YYYY-MM-DD') : undefined,
    alarmTypeCode: alarmType.value,
    channelCode: channel.value,
  })

  const getAlarms = (nextPage, condition) =>
    dispatch(adminActions.getAlarms({page: nextPage, limit: LIMIT, ...condition}))
      .unwrap()
      .then((response) => {
        setData(response.data)
        setPage(nextPage)
        setLoadError(null)
      })
      .catch(() => setLoadError(LOAD_ERROR_MESSAGE))

  const search = () => {
    const condition = currentCondition()
    setApplied(condition)
    getAlarms(0, condition)
  }

  React.useEffect(() => {
    !alarmOptions && dispatch(adminActions.getAlarmOptions())
    search()
  }, [])

  const typeOptions = [
    ALL_TYPE,
    ...map(alarmOptions?.alarmTypes, (item) => ({name: `알람 유형: ${item.name}`, value: item.code})),
  ]
  const channelOptions = [
    ALL_CHANNEL,
    ...map(alarmOptions?.channels, (item) => ({name: `발송 채널: ${item.name}`, value: item.code})),
  ]

  const headers = [
    {key: 'sendDateTime', title: '발송 일시', render: (row) => dateTime(row.sendDateTime)},
    {
      key: 'event',
      title: '이벤트',
      width: '20%',
      render: (row) =>
        row.eventStartDateTime
          ? `${formatDate(row.eventStartDateTime)} ${formatTime(row.eventStartDateTime)}~${formatTime(row.eventEndDateTime)}`
          : '-',
    },
    {key: 'alarmTypeName', title: '알람 유형'},
    {key: 'channelName', title: '발송 채널'},
    {key: 'targetCount', title: '수신 대상', render: (row) => `${formatNumber(row.targetCount || 0, 0)}명`},
    {
      key: 'result',
      title: '발송 결과',
      render: (row) =>
        `성공 ${formatNumber(row.successCount || 0, 0)} / 실패 ${formatNumber(row.failCount || 0, 0)}`,
    },
    {key: 'remark', title: '비고', width: '20%'},
  ]

  return (
    <div className="admin_alarm_container flex_column gap_16">
      <div className="box shadow filter_box flex flex_vertical_center gap_10">
        <DurationDatepicker
          size="md"
          type="day"
          format="yyyy.mm.dd"
          locale="ko"
          startDate={startDate}
          endDate={endDate}
          onChange={(start, end) => {
            setStartDate(start)
            setEndDate(end)
          }}
          style={{width: 280}}
        />
        <Select size="md" options={typeOptions} value={alarmType} onChange={(item) => item && setAlarmType(item)} />
        <Select size="md" options={channelOptions} value={channel} onChange={(item) => item && setChannel(item)} />
        <Button type="primary" size="md" onClick={search}>
          <Icon id="search" width={20} height={20} fill="#ffffff" />
          조회
        </Button>
      </div>

      <div className="box shadow table_box">
        <AdminTable
          size="lg"
          headers={headers}
          rows={data ? data.result : null}
          rowKey="alarmId"
          emptyText="조건에 맞는 발송 이력이 없습니다."
          error={loadError}
        />
        <Pagination page={page} total={data?.total} limit={LIMIT} onChange={(nextPage) => getAlarms(nextPage, applied)} />
      </div>

      <div className="note alarm_note">
        <b>※ 이벤트 알람은 카카오톡 알림톡으로 발송됩니다.</b>
        <br />
        알림톡은 유료 서비스입니다. 발송 키가 설정되기 전에는 이력만 남고 실제로 보내지 않습니다(미발송). 발송 결과의 성공은 발송
        요청이 접수된 건수입니다.
      </div>
    </div>
  )
}

export default AdminAlarmView
