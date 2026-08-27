from unittest.mock import Mock, patch

from django.test import TestCase, override_settings


@override_settings(TURNSTILE_SECRET_KEY="test-secret")
class TurnstileAuthMiddlewareTests(TestCase):
    def test_login_rejects_a_missing_token_before_djoser(self):
        response = self.client.post(
            "/auth/jwt/create/",
            {"email": "nobody@example.com", "password": "invalid"},
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("turnstile_token", response.json())

    @patch("core.turnstile.requests.post")
    def test_valid_login_token_reaches_djoser(self, siteverify_post):
        siteverify_response = Mock()
        siteverify_response.raise_for_status.return_value = None
        siteverify_response.json.return_value = {
            "success": True,
            "action": "login",
            "hostname": "testserver",
        }
        siteverify_post.return_value = siteverify_response

        response = self.client.post(
            "/auth/jwt/create/",
            {
                "email": "nobody@example.com",
                "password": "invalid",
                "turnstile_token": "valid-test-token",
            },
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 401)
        self.assertNotIn("turnstile_token", response.json())

    @patch("core.turnstile.requests.post")
    def test_token_for_another_action_is_rejected(self, siteverify_post):
        siteverify_response = Mock()
        siteverify_response.raise_for_status.return_value = None
        siteverify_response.json.return_value = {
            "success": True,
            "action": "signup",
            "hostname": "testserver",
        }
        siteverify_post.return_value = siteverify_response

        response = self.client.post(
            "/auth/jwt/create/",
            {
                "email": "nobody@example.com",
                "password": "invalid",
                "turnstile_token": "wrong-action-token",
            },
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("turnstile_token", response.json())
