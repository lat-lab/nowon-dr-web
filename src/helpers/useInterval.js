import React from 'react'

// 일정 간격으로 callback 을 실행한다 (ems-web 과 같은 훅). delay 가 null 이면 멈춘다
function useInterval(callback, delay) {
  const savedCallback = React.useRef()

  // 최신 callback 을 기억해 둔다
  React.useEffect(() => {
    savedCallback.current = callback
  }, [callback])

  React.useEffect(() => {
    function tick() {
      savedCallback.current()
    }
    if (delay !== null) {
      let id = setInterval(tick, delay)
      return () => clearInterval(id)
    }
  }, [delay])
}

export default useInterval
