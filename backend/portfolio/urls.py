from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

public_router = DefaultRouter(trailing_slash=True)
public_router.register("projects", views.ProjectViewSet, basename="project")

admin_router = DefaultRouter(trailing_slash=True)
admin_router.register("skill-categories", views.AdminSkillCategoryViewSet, basename="admin-skill-category")
admin_router.register("skills", views.AdminSkillViewSet, basename="admin-skill")
admin_router.register("projects", views.AdminProjectViewSet, basename="admin-project")
admin_router.register("experience", views.AdminExperienceViewSet, basename="admin-experience")
admin_router.register("education", views.AdminEducationViewSet, basename="admin-education")
admin_router.register("achievements", views.AdminAchievementViewSet, basename="admin-achievement")
admin_router.register("resume", views.AdminResumeViewSet, basename="admin-resume")
admin_router.register("contact-messages", views.AdminContactMessageViewSet, basename="admin-contact")

urlpatterns = [
    path("profile/", views.ProfileView.as_view(), name="profile"),
    path("site-settings/", views.SiteSettingsView.as_view(), name="site-settings"),
    path("skills/", views.SkillListView.as_view(), name="skills"),
    path("experience/", views.ExperienceListView.as_view(), name="experience"),
    path("education/", views.EducationListView.as_view(), name="education"),
    path("achievements/", views.AchievementListView.as_view(), name="achievements"),
    path("resume/download/", views.ResumeDownloadView.as_view(), name="resume-download"),
    path("contact/", views.ContactCreateView.as_view(), name="contact"),

    path("auth/csrf/", views.csrf_view, name="auth-csrf"),
    path("auth/login/", views.login_view, name="auth-login"),
    path("auth/logout/", views.logout_view, name="auth-logout"),
    path("auth/me/", views.me_view, name="auth-me"),

    path("admin/profile/", views.AdminProfileView.as_view(), name="admin-profile"),
    path("admin/site-settings/", views.AdminSiteSettingsView.as_view(), name="admin-site-settings"),
    path("admin/", include(admin_router.urls)),

    path("", include(public_router.urls)),
]
