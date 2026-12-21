"""Testes do render-dotenv (KAN-405). Rodar: python3 -m unittest scripts/ci/test_render_dotenv.py"""
import os
import subprocess
import sys
import unittest

SCRIPT = os.path.join(os.path.dirname(__file__), "render-dotenv-from-env.py")
PEM = "-----BEGIN PRIVATE KEY-----\nABC+/=\nDEF\n-----END PRIVATE KEY-----"


def render(extra):
    env = {"PATH": os.environ.get("PATH", ""), "PORT": "3000", **extra}
    out = subprocess.run([sys.executable, SCRIPT], env=env, capture_output=True, text=True)
    return out.returncode, out.stdout


class RenderDotenvTest(unittest.TestCase):
    def test_apple_vazios_sao_omitidos(self):
        code, out = render({k: "" for k in (
            "APPLE_SIGN_IN_ENABLED", "APPLE_CLIENT_ID", "APPLE_TEAM_ID", "APPLE_KEY_ID", "APPLE_PRIVATE_KEY")})
        self.assertEqual(code, 0)
        self.assertNotIn("APPLE_", out)

    def test_apple_preenchidos(self):
        _, out = render({"APPLE_SIGN_IN_ENABLED": "true", "APPLE_CLIENT_ID": "com.mayahtrip.web",
                         "APPLE_TEAM_ID": "TEAM123", "APPLE_KEY_ID": "KEY123"})
        for linha in ("APPLE_SIGN_IN_ENABLED=true", "APPLE_CLIENT_ID=com.mayahtrip.web",
                      "APPLE_TEAM_ID=TEAM123", "APPLE_KEY_ID=KEY123"):
            self.assertIn(linha, out.splitlines())

    def test_pem_multiline_vira_uma_linha(self):
        _, out = render({"APPLE_PRIVATE_KEY": PEM})
        linhas = [l for l in out.splitlines() if l.startswith("APPLE_PRIVATE_KEY=")]
        self.assertEqual(len(linhas), 1)
        self.assertEqual(linhas[0], 'APPLE_PRIVATE_KEY="' + PEM.replace("\n", "\\n") + '"')

    def test_pem_com_barra_n_literal_igual_multiline(self):
        _, a = render({"APPLE_PRIVATE_KEY": PEM})
        _, b = render({"APPLE_PRIVATE_KEY": PEM.replace("\n", "\\n")})
        self.assertEqual(a, b)


if __name__ == "__main__":
    unittest.main()
