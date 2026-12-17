from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils.text import slugify

from .validators import validate_image_upload, validate_pdf_upload


class SingletonModel(models.Model):
    """Base for one-row models. Always read/write pk=1."""

    class Meta:
        abstract = True

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class Profile(SingletonModel):
    name = models.CharField(max_length=120, default="Teerth Patel")
    title = models.CharField(max_length=120, default="Full Stack Developer")
    tagline = models.CharField(max_length=240, default="I build modern, scalable, and user-focused web applications.")
    bio = models.TextField(blank=True, default="")
    location = models.CharField(max_length=120, blank=True, default="Gujarat, India")
    email = models.EmailField(blank=True, default="your.email@example.com")
    github_url = models.URLField(blank=True, default="https://github.com/patelteerth2533-lab")
    linkedin_url = models.URLField(blank=True, default="https://www.linkedin.com/in/tirth-patel-0000a4378/")
    profile_image = models.ImageField(upload_to="profile/", blank=True, validators=[validate_image_upload])
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


class SiteSettings(SingletonModel):
    seo_title = models.CharField(max_length=160, default="Teerth Patel | Full Stack Developer")
    meta_description = models.CharField(
        max_length=320,
        default="Portfolio of Teerth Patel, a Full Stack Developer from Gujarat, India, building modern web applications with React, Django, and REST APIs.",
    )
    show_skill_levels = models.BooleanField(default=False)

    def __str__(self):
        return "Site settings"


class SkillCategory(models.Model):
    name = models.CharField(max_length=80, unique=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "name"]
        verbose_name_plural = "skill categories"

    def __str__(self):
        return self.name


class Skill(models.Model):
    category = models.ForeignKey(SkillCategory, on_delete=models.CASCADE, related_name="skills")
    name = models.CharField(max_length=80)
    level = models.PositiveSmallIntegerField(
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        help_text="Proficiency 0-100. Shown only when site setting 'show_skill_levels' is on.",
    )
    order = models.PositiveIntegerField(default=0)
    is_visible = models.BooleanField(default=True)

    class Meta:
        ordering = ["order", "name"]
        constraints = [models.UniqueConstraint(fields=["category", "name"], name="unique_skill_per_category")]

    def __str__(self):
        return self.name


class Project(models.Model):
    class Category(models.TextChoices):
        FULL_STACK = "full_stack", "Full Stack"
        FRONTEND = "frontend", "Frontend"
        BACKEND = "backend", "Backend"
        AI_AUTOMATION = "ai_automation", "AI / Automation"

    class Status(models.TextChoices):
        COMPLETED = "completed", "Completed"
        IN_PROGRESS = "in_progress", "In Development"
        PLANNED = "planned", "Planned"

    slug = models.SlugField(max_length=140, unique=True, blank=True)
    title = models.CharField(max_length=160)
    short_description = models.CharField(max_length=240)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=20, choices=Category.choices, default=Category.FULL_STACK)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.COMPLETED)
    technologies = models.JSONField(default=list, blank=True)
    key_features = models.JSONField(default=list, blank=True)
    thumbnail = models.ImageField(upload_to="projects/", blank=True, validators=[validate_image_upload])
    github_url = models.URLField(blank=True)
    live_url = models.URLField(blank=True)
    is_featured = models.BooleanField(default=False)
    is_visible = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["order", "-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.title)[:120] or "project"
            slug, n = base, 2
            while Project.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base}-{n}"
                n += 1
            self.slug = slug
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class Experience(models.Model):
    company = models.CharField(max_length=120)
    title = models.CharField(max_length=120)
    employment_type = models.CharField(max_length=60, blank=True)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    is_current = models.BooleanField(default=False)
    location = models.CharField(max_length=120, blank=True)
    responsibilities = models.JSONField(default=list, blank=True)
    technologies = models.JSONField(default=list, blank=True)
    achievements = models.JSONField(default=list, blank=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "-start_date"]
        verbose_name_plural = "experience"

    def __str__(self):
        return f"{self.title} at {self.company}"


class Education(models.Model):
    degree = models.CharField(max_length=160)
    institute = models.CharField(max_length=160)
    affiliation = models.CharField(max_length=160, blank=True)
    start_year = models.PositiveSmallIntegerField(null=True, blank=True)
    end_year = models.PositiveSmallIntegerField(
        null=True, blank=True, help_text="Graduation year. Placeholder until confirmed."
    )
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "-end_year"]

    def __str__(self):
        return self.degree


class Achievement(models.Model):
    class Kind(models.TextChoices):
        CERTIFICATION = "certification", "Certification"
        HACKATHON = "hackathon", "Hackathon"
        COURSE = "course", "Course"
        ACHIEVEMENT = "achievement", "Achievement"

    title = models.CharField(max_length=160)
    kind = models.CharField(max_length=20, choices=Kind.choices, default=Kind.CERTIFICATION)
    issuer = models.CharField(max_length=160, blank=True)
    issued_on = models.DateField(null=True, blank=True)
    credential_url = models.URLField(blank=True)
    description = models.CharField(max_length=300, blank=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "-issued_on"]

    def __str__(self):
        return self.title


class Resume(models.Model):
    file = models.FileField(upload_to="resume/", validators=[validate_pdf_upload])
    uploaded_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["-uploaded_at"]

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        if self.is_active:
            Resume.objects.exclude(pk=self.pk).update(is_active=False)

    def __str__(self):
        return self.file.name


class ContactMessage(models.Model):
    name = models.CharField(max_length=120)
    email = models.EmailField()
    subject = models.CharField(max_length=160)
    message = models.TextField(max_length=3000)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.subject} from {self.name}"
