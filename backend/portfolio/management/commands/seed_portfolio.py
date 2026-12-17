from datetime import date

from django.core.management.base import BaseCommand

from portfolio.models import Achievement, Education, Profile, Project, Skill, SkillCategory, SiteSettings

SKILLS = {
    "Frontend": ["HTML5", "CSS3", "JavaScript", "React.js", "Tailwind CSS"],
    "Backend": ["Python", "Django", "Django REST Framework", "REST APIs"],
    "Database": ["SQLite", "Database Design"],
    "Tools & Technologies": ["Git", "GitHub", "VS Code", "Docker", "Postman", "Redis", "Celery"],
    "Additional Learning": ["SEO", "AI Automation"],
}

PROJECTS = [
    {
        "title": "XIPRA – AI Interview Preparation Platform",
        "short_description": "AI-assisted platform for interview preparation with a Django REST API and React frontend.",
        "category": "full_stack", "status": "in_progress",
        "technologies": ["Django REST Framework", "React", "Vite", "Tailwind CSS", "Celery", "Redis", "Docker"],
        "key_features": ["Interview preparation workflow [placeholder: confirm features]",
                         "Background tasks with Celery and Redis [placeholder: confirm]"],
        "github_url": "https://github.com/patelteerth2533-lab/XIPRA",
        "is_featured": True, "order": 1,
    },
    {
        "title": "Cafe Management System",
        "short_description": "Web-based application for managing cafe operations.",
        "category": "full_stack", "status": "completed",
        "technologies": ["Full stack web technologies [placeholder: list stack]"],
        "key_features": ["[placeholder: describe menu/order features]"],
        "live_url": "https://cafe-managemant-3.onrender.com",
        "is_featured": True, "order": 2,
    },
    {
        "title": "Eshopping – E-commerce Website",
        "short_description": "Online shopping platform with product browsing and cart functionality.",
        "category": "frontend", "status": "completed",
        "technologies": ["Web technologies [placeholder: list stack]"],
        "key_features": ["Product browsing", "Shopping functionality [placeholder: confirm]"],
        "live_url": "https://eshopping-0qpl.onrender.com",
        "is_featured": True, "order": 3,
    },
    {
        "title": "FOCUS LOCK",
        "short_description": "Personal productivity software with application blocking.",
        "category": "backend", "status": "in_progress",
        "technologies": ["[placeholder: list stack]"],
        "key_features": ["Application blocking [placeholder: mark only confirmed features]"],
        "order": 4,
    },
    {
        "title": "PATEL AI Assistant",
        "short_description": "Personal AI assistant project.",
        "category": "ai_automation", "status": "in_progress",
        "technologies": ["[placeholder: list stack]"],
        "key_features": ["[placeholder: planned features]"],
        "order": 5,
    },
]


class Command(BaseCommand):
    help = "Create singleton rows and seed starter content with editable placeholders. Safe to re-run."

    def handle(self, *args, **options):
        Profile.load()
        SiteSettings.load()

        for order, (cat_name, names) in enumerate(SKILLS.items(), start=1):
            category, _ = SkillCategory.objects.get_or_create(name=cat_name, defaults={"order": order})
            for i, skill_name in enumerate(names, start=1):
                Skill.objects.get_or_create(category=category, name=skill_name, defaults={"order": i, "level": 0})

        for data in PROJECTS:
            Project.objects.get_or_create(title=data["title"], defaults=data)

        Education.objects.get_or_create(
            degree="Bachelor of Computer Applications (BCA)",
            institute="D.L. Patel Institute",
            defaults={
                "affiliation": "Hemchandracharya North Gujarat University (HNGU)",
                "start_year": None, "end_year": None, "order": 1,
            },
        )

        Achievement.objects.get_or_create(
            title="[Placeholder] Add your certification or achievement",
            defaults={"kind": "certification", "description": "Replace or delete in the admin dashboard.", "order": 1},
        )

        self.stdout.write(self.style.SUCCESS("Seed complete. Placeholders are marked with [placeholder]."))
