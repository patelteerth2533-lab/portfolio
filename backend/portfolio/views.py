from django.conf import settings
from django.core.mail import send_mail
from django.db.models import Prefetch
from django.http import FileResponse, Http404
from django.middleware.csrf import get_token
from django.contrib.auth import authenticate, login, logout
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import generics, mixins, status, viewsets
from rest_framework.decorators import api_view, permission_classes, throttle_classes, parser_classes
from rest_framework.parsers import JSONParser, MultiPartParser, FormParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.authentication import SessionAuthentication
from rest_framework.generics import CreateAPIView

from .models import (
    Achievement, ContactMessage, Education, Experience, Profile, Project,
    Resume, Skill, SkillCategory, SiteSettings,
)
from .permissions import IsStaffUser
from .serializers import (
    AchievementSerializer, ContactMessageSerializer, EducationSerializer,
    AdminContactMessageSerializer, ExperienceSerializer, ProfileSerializer, ProjectSerializer, ResumeSerializer,
    SiteSettingsSerializer, SkillCategoryAdminSerializer, SkillCategorySerializer,
    SkillSerializer,
)
from .throttles import ContactThrottle, LoginThrottle


# ---------- Public read-only endpoints ----------

class ProfileView(generics.RetrieveAPIView):
    serializer_class = ProfileSerializer
    permission_classes = [AllowAny]

    def get_object(self):
        return Profile.load()

    def get_serializer_context(self):
        return {"request": self.request}


class SiteSettingsView(generics.RetrieveAPIView):
    serializer_class = SiteSettingsSerializer
    permission_classes = [AllowAny]

    def get_object(self):
        return SiteSettings.load()


class SkillListView(generics.ListAPIView):
    serializer_class = SkillCategorySerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return SkillCategory.objects.prefetch_related(
            Prefetch("skills", queryset=Skill.objects.filter(is_visible=True))
        )


class ProjectViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ProjectSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        qs = Project.objects.filter(is_visible=True)
        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(category=category)
        return qs

    def get_serializer_context(self):
        return {"request": self.request}


class ExperienceListView(generics.ListAPIView):
    serializer_class = ExperienceSerializer
    permission_classes = [AllowAny]
    queryset = Experience.objects.all()


class EducationListView(generics.ListAPIView):
    serializer_class = EducationSerializer
    permission_classes = [AllowAny]
    queryset = Education.objects.all()


class AchievementListView(generics.ListAPIView):
    serializer_class = AchievementSerializer
    permission_classes = [AllowAny]
    queryset = Achievement.objects.all()


class ResumeDownloadView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        resume = Resume.objects.filter(is_active=True).first()
        if not resume:
            raise Http404("No resume available.")
        return FileResponse(resume.file.open("rb"), as_attachment=True,
                            filename="Teerth_Patel_Resume.pdf", content_type="application/pdf")


# ---------- Contact ----------

class ContactCreateView(CreateAPIView):
    serializer_class = ContactMessageSerializer
    permission_classes = [AllowAny]
    throttle_classes = [ContactThrottle]

    def perform_create(self, serializer):
        ip = self.request.META.get("REMOTE_ADDR")
        message = serializer.save(ip_address=ip)
        if settings.CONTACT_NOTIFY_EMAIL:
            send_mail(
                subject=f"[Portfolio] {message.subject}",
                message=f"From: {message.name} <{message.email}>\n\n{message.message}",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[settings.CONTACT_NOTIFY_EMAIL],
                fail_silently=True,
            )


# ---------- Auth ----------

@api_view(["GET"])
@permission_classes([AllowAny])
@ensure_csrf_cookie
def csrf_view(request):
    return Response({"csrfToken": get_token(request)})


@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([LoginThrottle])
def login_view(request):
    # Anonymous POSTs skip DRF's CSRF check, so enforce it explicitly.
    SessionAuthentication().enforce_csrf(request)
    username = str(request.data.get("username", "")).strip()
    password = str(request.data.get("password", ""))
    if not username or not password:
        return Response({"error": {"code": "validation_error", "message": "Username and password are required.", "fields": {}}},
                        status=status.HTTP_400_BAD_REQUEST)
    user = authenticate(request, username=username, password=password)
    if user is None or not user.is_staff:
        # Same message for both cases to avoid account enumeration.
        return Response({"error": {"code": "authentication_failed", "message": "Invalid credentials.", "fields": {}}},
                        status=status.HTTP_401_UNAUTHORIZED)
    login(request, user)
    return Response({"username": user.username, "is_staff": user.is_staff})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout_view(request):
    logout(request)
    return Response({"detail": "Logged out."})


@api_view(["GET"])
@permission_classes([AllowAny])
def me_view(request):
    if request.user.is_authenticated and request.user.is_staff:
        return Response({"username": request.user.username, "is_staff": True})
    return Response({"username": None, "is_staff": False}, status=status.HTTP_200_OK)


# ---------- Admin (staff only) ----------

class AdminProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = ProfileSerializer
    permission_classes = [IsStaffUser]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_object(self):
        return Profile.load()

    def get_serializer_context(self):
        return {"request": self.request}


class AdminSiteSettingsView(generics.RetrieveUpdateAPIView):
    serializer_class = SiteSettingsSerializer
    permission_classes = [IsStaffUser]

    def get_object(self):
        return SiteSettings.load()


class AdminSkillCategoryViewSet(viewsets.ModelViewSet):
    queryset = SkillCategory.objects.all()
    serializer_class = SkillCategoryAdminSerializer
    permission_classes = [IsStaffUser]


class AdminSkillViewSet(viewsets.ModelViewSet):
    queryset = Skill.objects.select_related("category").all()
    serializer_class = SkillSerializer
    permission_classes = [IsStaffUser]


class AdminProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer
    permission_classes = [IsStaffUser]
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    lookup_field = "slug"

    def get_serializer_context(self):
        return {"request": self.request}


class AdminExperienceViewSet(viewsets.ModelViewSet):
    queryset = Experience.objects.all()
    serializer_class = ExperienceSerializer
    permission_classes = [IsStaffUser]


class AdminEducationViewSet(viewsets.ModelViewSet):
    queryset = Education.objects.all()
    serializer_class = EducationSerializer
    permission_classes = [IsStaffUser]


class AdminAchievementViewSet(viewsets.ModelViewSet):
    queryset = Achievement.objects.all()
    serializer_class = AchievementSerializer
    permission_classes = [IsStaffUser]


class AdminResumeViewSet(viewsets.ModelViewSet):
    queryset = Resume.objects.all()
    serializer_class = ResumeSerializer
    permission_classes = [IsStaffUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class AdminContactMessageViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin,
                                 mixins.UpdateModelMixin, mixins.DestroyModelMixin,
                                 viewsets.GenericViewSet):
    queryset = ContactMessage.objects.all()
    serializer_class = AdminContactMessageSerializer
    permission_classes = [IsStaffUser]
    http_method_names = ["get", "patch", "delete", "head", "options"]
