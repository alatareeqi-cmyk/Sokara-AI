FROM python:3.11-slim-bookworm
RUN apt-get update && apt-get install -y --no-install-recommends default-jre-headless apktool aapt apksigner zipalign curl unzip ca-certificates && rm -rf /var/lib/apt/lists/*
ARG JADX_VERSION=1.5.1
RUN curl -fsSL "https://github.com/skylot/jadx/releases/download/v${JADX_VERSION}/jadx-${JADX_VERSION}.zip" -o /tmp/jadx.zip && mkdir /opt/jadx && unzip -q /tmp/jadx.zip -d /opt/jadx && rm /tmp/jadx.zip && chmod +x /opt/jadx/bin/jadx && ln -s /opt/jadx/bin/jadx /usr/local/bin/jadx
RUN pip install --no-cache-dir fastapi==0.115.6 uvicorn==0.34.0 python-multipart==0.0.20
RUN useradd -m -u 10001 sokara && mkdir /keys && chown sokara /keys
WORKDIR /app
COPY app.py /app/app.py
USER sokara
ENV JAVA_TOOL_OPTIONS=-Xmx1536m HOME=/tmp
EXPOSE 8000
CMD ["uvicorn","app:app","--host","0.0.0.0","--port","8000","--workers","1"]
