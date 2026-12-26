import os
import sys

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(ROOT_DIR, 'backend')
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

os.environ.setdefault('DB_MODE', 'sqlite')

from app import app as application  # PythonAnywhere WSGI entrypoint
app = application  # Gunicorn / standard WSGI entrypoint
