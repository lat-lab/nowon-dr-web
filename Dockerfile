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

# 빌드 결과물을 /app/build 로 복사
WORKDIR /app
COPY --from=build /usr/src/app/build ./build

# nginx 의 default.conf 를 지우고 프로젝트의 nginx.conf 를 넣는다
RUN rm /etc/nginx/conf.d/default.conf
COPY ./nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

# container 실행 시 자동으로 실행할 command. nginx 시작함
CMD ["nginx", "-g", "daemon off;"]
