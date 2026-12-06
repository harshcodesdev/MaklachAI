import runpy
import unittest
from pathlib import Path

findings = runpy.run_path(str(Path(__file__).with_name("check-secrets.py")))["findings"]


class SecretCheckTests(unittest.TestCase):
    def test_detects_provider_key_without_echoing_value(self):
        secret = "sk_" + "test_" + "a" * 24
        result = list(findings("key=" + secret))
        self.assertEqual(result, [(1, "Stripe API key")])
        self.assertNotIn(secret, repr(result))

    def test_detects_ultravox_literal(self):
        self.assertTrue(list(findings("ULTRAVOX_API_KEY=" + "a" * 8 + "." + "b" * 32)))

    def test_detects_remote_database_password(self):
        value = "postgresql://user:" + "example-password" + "@db.example/database"
        self.assertTrue(list(findings(value)))

    def test_empty_fields_and_environment_references_are_safe(self):
        text = "STRIPE_SECRET_KEY=\nSTRIPE_WEBHOOK_SECRET=\nNEXT_PUBLIC_APP_URL=http://localhost:3000\n"
        self.assertEqual(list(findings(text)), [])
        self.assertEqual(list(findings("AUTH_SECRET=${AUTH_SECRET}")), [])


if __name__ == "__main__":
    unittest.main()
