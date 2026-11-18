const APIConfig = {
  // 운영·개발 모두 같은 출처의 /api 로 호출한다 (nginx / webpack-dev-server 가 api 서버로 넘긴다)
  url: process.env.API_URL,
}

export default APIConfig
