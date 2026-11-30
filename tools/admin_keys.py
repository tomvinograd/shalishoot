"""The admins' question-editing key (see 'admins edit the questions' in index.html).

Admin changes to the questions are signed with one ECDSA P-256 key. The page holds its public half (ADMQ_KEY) and the
private half encrypted once per admin with that admin's password (ADMQ_WRAP: PBKDF2-SHA256 -> AES-GCM), so an admin's
phone can sign after the admin types the password, and nobody else can. The private key itself lives OUTSIDE the repo
(the repo is public): D:/Tom'sStuff/OrGames/shalishoot-secrets/admin-questions-key.json.

  python tools/admin_keys.py new                       # once: make the key (refuses if it exists)
  python tools/admin_keys.py public                    # the ADMQ_KEY line for index.html
  python tools/admin_keys.py wrap "<name>" "<password>"  # one ADMQ_WRAP entry (a new admin, or a changed password)

Passwords are never saved anywhere; the name is the login name in lower case (as in ADMINS).
"""
import base64
import json
import os
import sys
from pathlib import Path

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

SECRET = Path(__file__).resolve().parents[2] / 'shalishoot-secrets' / 'admin-questions-key.json'
ITER = 150000


def b64u(n):
    return base64.urlsafe_b64encode(n.to_bytes(32, 'big')).rstrip(b'=').decode()


def load():
    return json.loads(SECRET.read_text())


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'new':
        if SECRET.exists():
            sys.exit('the key already exists: ' + str(SECRET))
        k = ec.generate_private_key(ec.SECP256R1())
        pub = k.public_key().public_numbers()
        jwk = {'kty': 'EC', 'crv': 'P-256', 'x': b64u(pub.x), 'y': b64u(pub.y), 'd': b64u(k.private_numbers().private_value)}
        SECRET.parent.mkdir(parents=True, exist_ok=True)
        SECRET.write_text(json.dumps(jwk))
        print('made', SECRET)
    elif cmd == 'public':
        j = load()
        print(json.dumps({'kty': 'EC', 'crv': 'P-256', 'x': j['x'], 'y': j['y']}))
    elif cmd == 'wrap' and len(sys.argv) == 4:
        name, pw = sys.argv[2].strip().lower(), sys.argv[3]
        salt, iv = os.urandom(16), os.urandom(12)
        key = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=ITER).derive(pw.encode())
        ct = AESGCM(key).encrypt(iv, json.dumps(load()).encode(), None)   # ciphertext + tag, as WebCrypto expects
        e = lambda b: base64.b64encode(b).decode()
        print(json.dumps({name: {'s': e(salt), 'iv': e(iv), 'n': ITER, 'c': e(ct)}}, ensure_ascii=False))
    else:
        print(__doc__)


if __name__ == '__main__':
    main()
