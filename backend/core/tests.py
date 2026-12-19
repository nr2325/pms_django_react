from datetime import date

from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Project

User = get_user_model()


class ProjectApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="alice",
            password="TestPass!123",
        )
        self.other = User.objects.create_user(
            username="bob",
            password="TestPass!123",
        )
        self.list_url = reverse("project-list")

    def payload(self, **overrides):
        data = {
            "name": "Website Redesign",
            "description": "Revamp marketing site",
            "status": "active",
            "progress": 72,
            "due_date": "2026-12-31",
        }
        data.update(overrides)
        return data

    def test_unauthenticated_requests_are_forbidden(self):
        self.assertEqual(
            self.client.get(self.list_url).status_code,
            status.HTTP_403_FORBIDDEN,
        )
        response = self.client.post(
            self.list_url,
            self.payload(),
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(Project.objects.count(), 0)

    def test_create_project_sets_creator_and_returns_fields(self):
        self.client.force_authenticate(self.user)

        response = self.client.post(
            self.list_url,
            self.payload(),
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["name"], "Website Redesign")
        self.assertEqual(response.data["description"], "Revamp marketing site")
        self.assertEqual(response.data["status"], "active")
        self.assertEqual(response.data["progress"], 72)
        self.assertEqual(response.data["due_date"], "2026-12-31")
        self.assertEqual(response.data["created_by"], self.user.id)

        project = Project.objects.get()
        self.assertEqual(project.created_by, self.user)
        self.assertEqual(project.due_date, date(2026, 12, 31))

    def test_create_with_minimum_fields_uses_defaults(self):
        self.client.force_authenticate(self.user)

        response = self.client.post(
            self.list_url,
            {"name": "Minimal Project"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        project = Project.objects.get()
        self.assertEqual(project.description, "")
        self.assertEqual(project.status, Project.Status.PLANNING)
        self.assertEqual(project.progress, 0)
        self.assertIsNone(project.due_date)

    def test_list_shows_all_projects_to_any_authenticated_user(self):
        Project.objects.create(name="Alice Project", created_by=self.user)
        Project.objects.create(name="Admin Project", created_by=None)
        self.client.force_authenticate(self.other)

        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        names = [item["name"] for item in response.data]
        self.assertCountEqual(names, ["Alice Project", "Admin Project"])

    def test_partial_update_and_delete(self):
        project = Project.objects.create(
            name="Old Name",
            status=Project.Status.PLANNING,
            progress=10,
            due_date=date(2026, 12, 31),
            created_by=self.user,
        )
        self.client.force_authenticate(self.other)
        detail_url = reverse("project-detail", args=[project.pk])

        patch_response = self.client.patch(
            detail_url,
            {
                "name": "Updated Name",
                "status": "completed",
                "progress": 100,
                "due_date": None,
            },
            format="json",
        )

        self.assertEqual(patch_response.status_code, status.HTTP_200_OK)
        project.refresh_from_db()
        self.assertEqual(project.name, "Updated Name")
        self.assertEqual(project.status, Project.Status.COMPLETED)
        self.assertEqual(project.progress, 100)
        self.assertIsNone(project.due_date)
        self.assertEqual(project.created_by, self.user)
        self.assertEqual(patch_response.data["created_by"], self.user.id)

        delete_response = self.client.delete(detail_url)

        self.assertEqual(delete_response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Project.objects.filter(pk=project.pk).exists())

    def test_validation_errors(self):
        self.client.force_authenticate(self.user)
        invalid_payloads = [
            self.payload(name=""),
            self.payload(name="   "),
            self.payload(progress=-1),
            self.payload(progress=101),
            self.payload(status="invalid"),
            self.payload(due_date="not-a-date"),
        ]

        for data in invalid_payloads:
            with self.subTest(data=data):
                response = self.client.post(self.list_url, data, format="json")
                self.assertEqual(
                    response.status_code,
                    status.HTTP_400_BAD_REQUEST,
                )

        self.assertEqual(Project.objects.count(), 0)
