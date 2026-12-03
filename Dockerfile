FROM node:20 AS build

# 작업 폴더를 만들고 패키지 설치 (package-lock.json 기준으로 같은 버전을 설치한다)
WORKDIR /usr/src/app
COPY package.json package-lock.json .npmrc ./
RUN npm ci

# 소스를 작업폴더로 복사하고 빌드
COPY . .
RUN npm run build

FROM nginx:alpine

ENV TZ=Asia/Seoul
# 서버의 run.sh 가 이 표시가 붙은 예전 이미지만 골라 지운다 (다른 서비스의 이미지는 건드리지 않는다)
LABEL app="nowon-dr"

# 빌드 결과물을 /app/build 로 복사
WORKDIR /app
COPY --from=build /usr/src/app/build ./build

# api 서버 주소. 컨테이너 이름이 다르면 실행할 때 -e API_URL=http://이름:8001 로 바꾼다
ENV API_URL=http://api:8001

# nginx 의 default.conf 를 지우고 프로젝트의 설정을 넣는다.
# templates 폴더의 파일은 컨테이너가 뜰 때 환경변수(API_URL)를 채워 conf.d 로 들어간다
RUN rm /etc/nginx/conf.d/default.conf
COPY ./nginx.conf.template /etc/nginx/templates/default.conf.template

EXPOSE 80

# container 실행 시 자동으로 실행할 command. nginx 시작함
CMD ["nginx", "-g", "daemon off;"]
