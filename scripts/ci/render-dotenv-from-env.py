#!/usr/bin/env python3
"""Gera um .env a partir das variáveis já exportadas no processo (CI / GitHub Environment).

Uso:
  python3 scripts/ci/render-dotenv-from-env.py > .env.hml
  DEPLOY_ENV_FILE=.env.hml ./scripts/deploy-teste.sh

Só escreve chaves presentes no ambiente (não inventa vazio).
Valores com $ ou quebra de linha saem entre aspas simples/duplas compatíveis com dotenv.
"""
from __future__ import annotations

import os
import sys

# Ordem estável; espelha .env.example (app secrets + infra configurável).
# Overrides de HML (DB/Redis/Kafka/CORS/NODE_ENV) o deploy-teste aplica depois.
KEYS = [
    "PORT",
    "JWT_ACCESS_SECRET",
    "JWT_ACCESS_TTL_SECONDS",
    "SMTP_HOST",
    "SMTP_PORT",
    "SMTP_USER",
    "SMTP_PASSWORD",
    "SMTP_FROM",
    "RESEND_API_KEY",
    "SIGN_UP_CODE_TTL_MINUTES",
    "SIGN_UP_RATE_LIMIT_PER_MINUTE",
    "MAIL_MAILER",
    "MAIL_HOST",
    "MAIL_PORT",
    "MAIL_USERNAME",
    "MAIL_PASSWORD",
    "MAIL_ENCRYPTION",
    "MAIL_FROM_ADDRESS",
    "MAIL_FROM_NAME",
    "GOOGLE_CLIENT_ID",
    "GOOGLE_IOS_CLIENT_ID",
    "GOOGLE_ANDROID_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
    "GOOGLE_REDIRECT_URI",
    "GOOGLE_MAPS_API_KEY",
    "GOOGLE_PLACES_API_KEY",
    "GOOGLE_PLACES_CACHE_TTL_SECONDS",
    # KAN-405: Sign in with Apple. Vazios são omitidos (deploy não quebra sem secret).
    "APPLE_SIGN_IN_ENABLED",
    "APPLE_CLIENT_ID",
    "APPLE_TEAM_ID",
    "APPLE_KEY_ID",
    "APPLE_PRIVATE_KEY",
    "OPENAI_API_KEY",
    # KAN-287: liga o log de chamadas (só o valor "true" grava no banco).
    "LOG_GPT_ENABLED",
    "LOG_GOOGLE_ENABLED",
    "OPENAI_GPT5_API_URL",
    "OPENAI_GPT5_TIMEOUT",
    "CHAT_HIBRIDO_MAX_EXECUTION",
    "OPENAI_GPT5_STORE",
    "OPENAI_GPT5_MODEL",
    "OPENAI_GPT5_REASONING_EFFORT",
    "OPENAI_GPT5_VERBOSITY",
    "FILESYSTEM_DISK",
    "GCS_PROJECT_ID",
    "GCS_KEY_FILE",
    "GCS_BUCKET",
    "GCS_BUCKET_PLACES",
    "GCS_BUCKET_DB_BACKUPS",
    "GCS_PATH_PREFIX",
    "GCS_STORAGE_API_URI",
    "ASAAS_API_KEY",
    "ASAAS_ENV",
    "ASAAS_API_URL",
    "ASAAS_WEBHOOK_TOKEN",
    "TIKTOK_API_ENABLED",
    "TIKTOK_LOG_REQUESTS",
    "TIKTOK_API_PROVIDER",
    "TIKTOK_API_BASE_URL",
    "TIKTOK_API_KEY",
    "TIKTOK_RAPIDAPI_HOST",
    "TIKTOK_SEARCH_PATH",
    "TIKTOK_QUERY_PARAM",
    "TIKTOK_MAX_VIDEOS",
    "TIKTOK_TIMEOUT",
    "TIKTOK_CACHE_TTL_DAYS",
    "RATE_LIMIT_ENABLED",
    "RATE_LIMIT_API_PER_MINUTE",
    "RATE_LIMIT_API_PER_HOUR",
    "RATE_LIMIT_API_PER_DAY",
    "ADMIN_EMAIL",
    "ADMIN_PASSWORD",
    "UPLOADS_DIR",
    "KAFKA_CLIENT_ID",
    "KAFKA_GROUP_ID",
    "KAFKA_TOPIC_TRIP_INVITE",
    "KAFKA_TOPIC_PLACE_UPSERT",
    "KAFKA_GROUP_ID_CATALOG",
    "KAFKA_TOPIC_ITINERARY_GENERATION",
    "KAFKA_TOPIC_PUSH_DELIVERY",
    "UNSPLASH_ACCESS_KEY",
    "UNSPLASH_API_URL",
    "UNSPLASH_CACHE_TTL_SECONDS",
    "FCM_PROJECT_ID",
    "FCM_CLIENT_EMAIL",
    "FCM_PRIVATE_KEY",
    "FCM_WEB_PUSH_VAPID_KEY",
    "MAYA_FREE_DAILY_LIMIT",
    "MAYA_PRO_DAILY_LIMIT",
    "EXPENSE_NOTIFY_MIN_AMOUNT",
    "README_API_KEY",
    "METRICS_TOKEN",
]


def normalize_value(key: str, raw: str) -> str:
    # KAN-405: chave PEM colada no secret com \n literal vira quebra real,
    # para o dotenv não gerar barras extras ("\\n") dentro das aspas duplas.
    if key.endswith("PRIVATE_KEY") and "\n" not in raw and "\\n" in raw:
        return raw.replace("\\n", "\n")
    return raw


def format_value(raw: str) -> str:
    # Asaas e similares começam com $ — aspas simples evitam expansão.
    if raw.startswith("$") or "'" not in raw:
        if any(ch in raw for ch in ("\n", '"', " ", "#", "$")) or raw.startswith("$"):
            if "\n" in raw or "\\" in raw:
                # FCM etc.: Nest espera \n literal dentro de aspas duplas
                escaped = raw.replace("\\", "\\\\").replace("\n", "\\n").replace('"', '\\"')
                return f'"{escaped}"'
            return f"'{raw}'"
        return raw
    escaped = raw.replace("\\", "\\\\").replace("\n", "\\n").replace('"', '\\"')
    return f'"{escaped}"'


def main() -> int:
    lines = [
        "# Gerado pelo CI a partir do GitHub Environment (hml).",
        "# Overrides de infra HML (DB/Redis/Kafka/CORS/NODE_ENV) o deploy-teste aplica em seguida.",
        "",
    ]
    wrote = 0
    for key in KEYS:
        if key not in os.environ:
            continue
        val = os.environ[key]
        # GitHub às vezes injeta string vazia para secret ausente em alguns contextos
        if val == "" and (
            key.endswith(("_KEY", "_SECRET", "_PASSWORD", "_TOKEN", "PRIVATE_KEY"))
            or key.startswith("APPLE_")
        ):
            continue
        lines.append(f"{key}={format_value(normalize_value(key, val))}")
        wrote += 1
    sys.stdout.write("\n".join(lines) + "\n")
    sys.stderr.write(f"render-dotenv: {wrote} keys\n")
    return 0 if wrote else 1


if __name__ == "__main__":
    raise SystemExit(main())
