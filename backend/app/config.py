import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / '.env')

DEFAULT_DB_PATH = (BASE_DIR / 'alia_innovation.db').as_posix()

DATABASE_URL: str = os.getenv('DATABASE_URL', f'sqlite:///{DEFAULT_DB_PATH}')
JWT_SECRET_KEY: str = os.getenv('JWT_SECRET_KEY', 'alia-dev-secret-key-change-in-production-32chars')
JWT_ALGORITHM: str = os.getenv('JWT_ALGORITHM', 'HS256')
JWT_EXPIRE_MINUTES: int = int(os.getenv('JWT_EXPIRE_MINUTES', '720'))
SCHEDULER_INTERVAL_SECONDS: int = int(os.getenv('SCHEDULER_INTERVAL_SECONDS', '300'))

SMTP_HOST: str = os.getenv('SMTP_HOST', '')
SMTP_PORT: int = int(os.getenv('SMTP_PORT', '587'))
SMTP_USER: str = os.getenv('SMTP_USER', '')
SMTP_PASSWORD: str = os.getenv('SMTP_PASSWORD', '')
SMTP_FROM: str = os.getenv('SMTP_FROM', 'noreply@alia.local')

WHATSAPP_API_URL: str = os.getenv('WHATSAPP_API_URL', '')
WHATSAPP_TOKEN: str = os.getenv('WHATSAPP_TOKEN', '')
VOICE_API_URL: str = os.getenv('VOICE_API_URL', '')
VOICE_API_TOKEN: str = os.getenv('VOICE_API_TOKEN', '')
AI_API_KEY: str = os.getenv('AI_API_KEY', '')
