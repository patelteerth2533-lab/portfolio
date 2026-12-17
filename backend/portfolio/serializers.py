from rest_framework import serializers

from .models import (
    Achievement, ContactMessage, Education, Experience, Profile, Project,
    Resume, Skill, SkillCategory, SiteSettings,
)


class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = ["name", "title", "tagline", "bio", "location", "email",
                  "github_url", "linkedin_url", "profile_image", "updated_at"]
        read_only_fields = ["updated_at"]


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = ["seo_title", "meta_description", "show_skill_levels"]


class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ["id", "category", "name", "level", "order", "is_visible"]


class SkillCategorySerializer(serializers.ModelSerializer):
    skills = serializers.SerializerMethodField()

    class Meta:
        model = SkillCategory
        fields = ["id", "name", "order", "skills"]

    def get_skills(self, obj):
        visible = obj.skills.filter(is_visible=True)
        return SkillSerializer(visible, many=True).data


class SkillCategoryAdminSerializer(serializers.ModelSerializer):
    skills = SkillSerializer(many=True, read_only=True)

    class Meta:
        model = SkillCategory
        fields = ["id", "name", "order", "skills"]


class ProjectSerializer(serializers.ModelSerializer):
    category_label = serializers.CharField(source="get_category_display", read_only=True)
    status_label = serializers.CharField(source="get_status_display", read_only=True)
    thumbnail_url = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            "id", "slug", "title", "short_description", "description", "category",
            "category_label", "status", "status_label", "technologies", "key_features",
            "thumbnail", "thumbnail_url", "github_url", "live_url", "is_featured",
            "is_visible", "order",
        ]
        read_only_fields = ["slug"]
        extra_kwargs = {"thumbnail": {"write_only": True, "required": False}}

    def get_thumbnail_url(self, obj):
        request = self.context.get("request")
        if not obj.thumbnail:
            return None
        return request.build_absolute_uri(obj.thumbnail.url) if request else obj.thumbnail.url

    def validate_technologies(self, value):
        return _clean_string_list(value, max_items=20, max_len=40)

    def validate_key_features(self, value):
        return _clean_string_list(value, max_items=12, max_len=200)


class ExperienceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Experience
        fields = ["id", "company", "title", "employment_type", "location", "start_date",
                  "end_date", "is_current", "responsibilities", "technologies",
                  "achievements", "order"]

    def validate_responsibilities(self, value):
        return _clean_string_list(value, max_items=15, max_len=300)

    def validate_technologies(self, value):
        return _clean_string_list(value, max_items=20, max_len=40)

    def validate_achievements(self, value):
        return _clean_string_list(value, max_items=10, max_len=300)


class EducationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Education
        fields = ["id", "degree", "institute", "affiliation", "start_year", "end_year", "order"]


class AchievementSerializer(serializers.ModelSerializer):
    kind_label = serializers.CharField(source="get_kind_display", read_only=True)

    class Meta:
        model = Achievement
        fields = ["id", "title", "kind", "kind_label", "issuer", "issued_on",
                  "credential_url", "description", "order"]


class ResumeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resume
        fields = ["id", "file", "uploaded_at", "is_active"]
        read_only_fields = ["uploaded_at"]


class ContactMessageSerializer(serializers.ModelSerializer):
    # Honeypot: real users never fill this hidden field. Bots often do.
    website = serializers.CharField(required=False, allow_blank=True, write_only=True)

    class Meta:
        model = ContactMessage
        fields = ["id", "name", "email", "subject", "message", "website", "created_at", "is_read"]
        read_only_fields = ["id", "created_at", "is_read"]

    def validate_name(self, value):
        return _strip_tags(value)

    def validate_subject(self, value):
        return _strip_tags(value)

    def validate_message(self, value):
        value = value.strip()
        if len(value) < 10:
            raise serializers.ValidationError("Message must be at least 10 characters.")
        return _strip_tags(value)

    def validate(self, attrs):
        if attrs.pop("website", ""):
            raise serializers.ValidationError("Spam detected.")
        return attrs


class AdminContactMessageSerializer(serializers.ModelSerializer):
    """Admins can read messages and toggle is_read. Message content is never editable."""

    class Meta:
        model = ContactMessage
        fields = ["id", "name", "email", "subject", "message", "ip_address", "created_at", "is_read"]
        read_only_fields = ["id", "name", "email", "subject", "message", "ip_address", "created_at"]


def _clean_string_list(value, max_items, max_len):
    if not isinstance(value, list):
        raise serializers.ValidationError("Expected a list of strings.")
    if len(value) > max_items:
        raise serializers.ValidationError(f"No more than {max_items} items allowed.")
    cleaned = []
    for item in value:
        if not isinstance(item, str):
            raise serializers.ValidationError("Every item must be a string.")
        item = item.strip()
        if item:
            cleaned.append(item[:max_len])
    return cleaned


def _strip_tags(value):
    """Remove angle brackets to prevent markup injection in notification emails and admin views."""
    return value.replace("<", "").replace(">", "").strip()
