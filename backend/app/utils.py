import bcrypt
import jwt
import os
from datetime import datetime, timedelta

def hash_password(password: str) -> str:
    """Hash a plain password using bcrypt."""
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    """Verify a plain password against the stored bcrypt hash."""
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))


def _get_jwt_secret() -> str:
    """Return the JWT signing secret from the environment; refuse to run without one."""
    secret = os.getenv('JWT_SECRET') or os.getenv('SECRET_KEY')
    if not secret:
        raise RuntimeError('JWT_SECRET (or SECRET_KEY) must be set in the environment')
    return secret

def generate_jwt(user_id: int, role: str) -> str:
    """Generate a JWT token for a user.
    Uses secrets from environment variables.
    """
    secret = _get_jwt_secret()
    algorithm = os.getenv('JWT_ALGORITHM', 'HS256')
    exp_seconds = int(os.getenv('JWT_EXP_DELTA_SECONDS', '3600'))
    payload = {
        'sub': str(user_id),
        'role': role,
        'iat': datetime.utcnow(),
        'exp': datetime.utcnow() + timedelta(seconds=exp_seconds)
    }
    token = jwt.encode(payload, secret, algorithm=algorithm)
    # In PyJWT >=2.0, jwt.encode returns a string
    return token

def decode_jwt(token: str):
    """Decode a JWT token and return the payload.
    Returns None if token is invalid or expired.
    """
    secret = _get_jwt_secret()
    algorithm = os.getenv('JWT_ALGORITHM', 'HS256')
    try:
        payload = jwt.decode(token, secret, algorithms=[algorithm],
                             options={"verify_sub": False})
        # Normalize sub to int for DB queries
        if payload.get('sub') is not None:
            payload['sub'] = int(payload['sub'])
        return payload
    except Exception:
        return None
