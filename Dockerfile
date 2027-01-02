FROM node:24-bookworm-slim AS ui
WORKDIR /build/client
COPY client/package*.json ./
RUN npm ci --no-audit --no-fund
COPY client/ ./
RUN npm run build

FROM maven:3.9-eclipse-temurin-21 AS backend
WORKDIR /build/server
COPY server/pom.xml ./
COPY server/src/main/ ./src/main/
COPY --from=ui /build/client/dist/ /build/client/dist/
RUN mvn --batch-mode -Pbundle -Dmaven.test.skip=true package

FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
COPY --from=backend /build/server/target/release/new-smile.jar /app/clinic.jar
ENV HOST=0.0.0.0 PORT=8080
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["java","-XX:MaxRAMPercentage=55","-XX:+ExitOnOutOfMemoryError","-jar","/app/clinic.jar"]
