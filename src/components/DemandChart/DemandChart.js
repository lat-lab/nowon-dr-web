import React from 'react'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import {map, filter, findIndex, min, max} from 'lodash-es'
import {formatKw} from '../../helpers/utility'

import './DemandChart.scss'

const PRIMARY = '#12895f'
const SUB = '#55695e'

// 캠페인 종료 시각까지 가로축을 늘릴 수 있는 최대 길이 (분)
const MAX_EXTEND_MINUTES = 180

const toMinutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))
const toTime = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

// 세로축 눈금 간격: 값 범위를 4칸 안팎으로 나누는 1·2·5 단위
const niceStep = (range) => {
  if (!(range > 0)) return 1
  const rough = range / 4
  const pow = Math.pow(10, Math.floor(Math.log10(rough)))
  const unit = rough / pow
  return (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 5 ? 5 : 10) * pow
}
// 소수 계산의 끝자리 오차를 없앤다 (0.30000000000000004 → 0.3)
const tidy = (value) => Number(value.toFixed(6))

// data: [{time: 'HH:mm', kw}], band: 캠페인 구간 {from: 'HH:mm', to: 'HH:mm'}, tickInterval: 가로축 눈금 간격(분)
function DemandChart({data, band, height = 180, tickInterval = 30}) {
  const options = React.useMemo(() => {
    const categories = map(data, 'time')
    const values = map(data, 'kw')

    // y 축은 값 범위에 맞춰 잡는다 (위아래 10% 여유, 0 아래로는 내리지 않는다)
    const numbers = filter(values, (value) => typeof value === 'number' && !Number.isNaN(value))
    let low = 0
    let high = 100
    let step = 20
    if (numbers.length) {
      const valueMin = min(numbers)
      const valueMax = max(numbers)
      const span = valueMax - valueMin
      const pad = span > 0 ? span * 0.1 : Math.max(Math.abs(valueMax) * 0.1, 0.1)
      step = tidy(niceStep(span + pad * 2))
      low = tidy(Math.floor((valueMin - pad) / step) * step)
      if (valueMin >= 0 && low < 0) low = 0
      high = tidy(Math.ceil((valueMax + pad) / step) * step)
    }

    const plotBands = []
    if (band && categories.length) {
      // 첫 시각부터 몇 분 뒤인지로 비교한다 (자정을 넘는 구간도 순서가 맞게. 첫 시각보다 앞이면 음수)
      const base = toMinutes(categories[0])
      const rel = (time) => {
        const diff = (toMinutes(time) - base + 1440) % 1440
        return diff > 720 ? diff - 1440 : diff
      }
      const from = rel(band.from)
      const to = rel(band.to)
      let last = rel(categories[categories.length - 1])
      // 캠페인이 끝나지 않았으면 가로축을 종료 시각까지 늘린다 (값은 비워 둔다)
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
          return `${this.x}<br/><b>${formatKw(this.y)} kW</b>`
        },
      },
      xAxis: {
        categories,
        // 값이 없는 뒤쪽(늘린 부분)도 축에 포함한다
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
        tickInterval: step,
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
