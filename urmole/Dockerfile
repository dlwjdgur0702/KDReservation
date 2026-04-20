# Multi-stage build for smaller image size

# Stage 1: Build
FROM gradle:8.10-jdk21-alpine AS build
WORKDIR /app

# Copy gradle wrapper and build files first for better caching
COPY gradlew .
COPY gradle gradle
COPY build.gradle .
COPY settings.gradle .

# Copy source code
COPY src src

# Build application
RUN ./gradlew bootJar --no-daemon --stacktrace

# Stage 2: Runtime
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Install dependencies for runtime
RUN apk add --no-cache tzdata

# Set timezone
ENV TZ=Asia/Seoul

# Copy jar from build stage
COPY --from=build /app/build/libs/*.jar app.jar

# Create non-root user for security
RUN addgroup -S spring && adduser -S spring -G spring
USER spring:spring

# Expose port
EXPOSE 8080

# Run application
ENTRYPOINT ["java", "-jar", "app.jar"]
