import React from 'react'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import {map, findIndex, min, max} from 'lodash-es'

import './DemandChart.scss'

const PRIMARY = '#12895f'
const SUB = '#55695e'

// 캠페인 종료 시각까지 가로축을 늘릴 수 있는 최대 길이 (분)
const MAX_EXTEND_MINUTES = 180

// 'HH:mm' ↔ 분
const toMinutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))
const toTime = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

// 현재 수요전력 그래프 (최근 2시간, 1분 단위)
//  - data: [{time: 'HH:mm', kw}]
//  - band: {from: 'HH:mm', to: 'HH:mm'} 캠페인 구간을 띠로 표시한다
//  - tickInterval: 가로축 눈금 간격 (분). 참여자 웹앱 30분, 운영자 화면 15분
function DemandChart({data, band, height = 180, tickInterval = 30}) {
  const options = React.useMemo(() => {
    const categories = map(data, 'time')
    const values = map(data, 'kw')

    // y 축: 데이터 범위를 20kW 단위로 넉넉하게 잡는다
    const low = values.length ? Math.floor((min(values) - 5) / 20) * 20 : 0
    const high = values.length ? Math.ceil((max(values) + 5) / 20) * 20 : 100

    const plotBands = []
    if (band && categories.length) {
      // 시각은 그래프의 첫 시각부터 몇 분 뒤인지로 비교한다 (자정을 넘는 구간도 순서가 맞게. 첫 시각보다 앞이면 음수)
      const base = toMinutes(categories[0])
      const rel = (time) => {
        const diff = (toMinutes(time) - base + 1440) % 1440
        return diff > 720 ? diff - 1440 : diff
      }
      const from = rel(band.from)
      const to = rel(band.to)
      let last = rel(categories[categories.length - 1])
      // 캠페인이 아직 끝나지 않았으면 가로축을 종료 시각까지 늘려서 구간 전체가 보이게 한다 (값은 비워 둔다)
      if (to > last && to - last <= MAX_EXTEND_MINUTES) {
        while (last < to) {
          last += 1
          categories.push(toTime((base + last) % 1440))
        }
      }
      if (from <= last && to >= 0) {
        const indexOf = (target) => {
          if (target <= 0) return 0
          if (target >= last) return categories.length - 1
          const index = findIndex(categories, (time) => rel(time) >= target)
          return index < 0 ? categories.length - 1 : index
        }
        plotBands.push({
          from: indexOf(from),
          to: indexOf(to),
          color: 'rgba(245,200,66,.38)',
          label: {text: '캠페인', style: {color: '#7a5200', fontWeight: '700', fontSize: '11px'}},
        })
      }
    }

    return {
      chart: {
        type: 'areaspline',
        height,
        animation: false,
        spacing: [8, 4, 2, 0],
        backgroundColor: 'transparent',
        style: {fontFamily: 'Pretendard Variable, sans-serif'},
      },
      title: {text: null},
      credits: {enabled: false},
      legend: {enabled: false},
      tooltip: {
        formatter: function () {
          return `${this.x}<br/><b>${this.y} kW</b>`
        },
      },
      xAxis: {
        categories,
        // 값이 없는 뒤쪽(캠페인 종료 시각까지 늘린 부분)도 축에 포함한다
        min: 0,
        max: categories.length - 1,
        tickInterval,
        lineColor: '#d5e2d9',
        tickLength: 0,
        labels: {style: {color: SUB, fontSize: '11px'}},
        plotBands,
      },
      yAxis: {
        min: low,
        max: high,
        tickInterval: 20,
        title: {text: null},
        gridLineColor: '#e3ece6',
        labels: {style: {color: SUB, fontSize: '11px'}},
      },
      plotOptions: {
        series: {
          animation: false,
          marker: {enabled: false},
          lineWidth: 3,
          color: PRIMARY,
          fillColor: {
            linearGradient: {x1: 0, y1: 0, x2: 0, y2: 1},
            stops: [
              [0, 'rgba(18,137,95,.28)'],
              [1, 'rgba(18,137,95,0)'],
            ],
          },
        },
      },
      series: [{name: '수요전력', data: values}],
    }
  }, [data, band?.from, band?.to, height, tickInterval])

  if (!data || data.length === 0) {
    return (
      <div className="demand_chart_empty flex center" style={{height}}>
        계측값이 없습니다
      </div>
    )
  }
  return (
    <div className="demand_chart">
      <HighchartsReact highcharts={Highcharts} options={options} />
    </div>
  )
}

export default DemandChart
