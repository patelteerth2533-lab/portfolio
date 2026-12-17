from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from portfolio.models import Project, SkillCategory


class PublicApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        Project.objects.create(title="Visible", short_description="x", is_visible=True, category="frontend")
        Project.objects.create(title="Hidden", short_description="x", is_visible=False)

    def test_profile_is_public(self):
        res = self.client.get("/api/profile/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["name"], "Teerth Patel")

    def test_only_visible_projects_listed(self):
        res = self.client.get("/api/projects/")
        titles = [p["title"] for p in res.data["results"]] if isinstance(res.data, dict) and "results" in res.data else [p["title"] for p in res.data]
        self.assertIn("Visible", titles)
        self.assertNotIn("Hidden", titles)

    def test_category_filter(self):
        res = self.client.get("/api/projects/?category=backend")
        data = res.data["results"] if isinstance(res.data, dict) and "results" in res.data else res.data
        self.assertEqual(data, [])

    def test_public_cannot_write_admin_data(self):
        res = self.client.post("/api/admin/skill-categories/", {"name": "Hack"}, format="json")
        self.assertIn(res.status_code, (401, 403))
        self.assertFalse(SkillCategory.objects.filter(name="Hack").exists())


class ContactTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.payload = {"name": "Recruiter", "email": "r@example.com",
                        "subject": "Internship", "message": "We would like to talk about a role."}

    @override_settings(REST_FRAMEWORK={
        "DEFAULT_AUTHENTICATION_CLASSES": ["rest_framework.authentication.SessionAuthentication"],
        "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticatedOrReadOnly"],
        "DEFAULT_THROTTLE_RATES": {"anon": "1000/minute", "contact": "1000/hour", "login": "1000/minute"},
        "EXCEPTION_HANDLER": "portfolio.exceptions.api_exception_handler",
    })
    def test_valid_message_saved(self):
        res = self.client.post("/api/contact/", self.payload, format="json")
        self.assertEqual(res.status_code, 201)

    def test_honeypot_rejected(self):
        res = self.client.post("/api/contact/", {**self.payload, "website": "http://spam"}, format="json")
        self.assertEqual(res.status_code, 400)
        self.assertEqual(res.data["error"]["code"], "validation_error")

    def test_short_message_rejected(self):
        res = self.client.post("/api/contact/", {**self.payload, "message": "hi"}, format="json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("message", res.data["error"]["fields"])


class AuthTests(TestCase):
    def setUp(self):
        self.client = APIClient(enforce_csrf_checks=True)
        User = get_user_model()
        self.staff = User.objects.create_user("owner", password="a-long-test-password", is_staff=True)
        self.user = User.objects.create_user("visitor", password="a-long-test-password", is_staff=False)

    def test_login_without_csrf_rejected(self):
        res = self.client.post("/api/auth/login/", {"username": "owner", "password": "a-long-test-password"}, format="json")
        self.assertEqual(res.status_code, 403)

    def test_non_staff_cannot_login(self):
        token = self.client.get("/api/auth/csrf/").data["csrfToken"]
        res = self.client.post("/api/auth/login/", {"username": "visitor", "password": "a-long-test-password"},
                               format="json", HTTP_X_CSRFTOKEN=token)
        self.assertEqual(res.status_code, 401)

    def test_admin_endpoint_requires_staff(self):
        self.client.force_login(self.user)
        res = self.client.get("/api/admin/contact-messages/")
        self.assertEqual(res.status_code, 403)

    def test_staff_can_list_admin_endpoints(self):
        self.client.force_login(self.staff)
        res = self.client.get("/api/admin/projects/")
        self.assertEqual(res.status_code, 200)
