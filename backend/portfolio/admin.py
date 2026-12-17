from django.contrib import admin

from .models import (
    Achievement, ContactMessage, Education, Experience, Profile, Project,
    Resume, Skill, SkillCategory, SiteSettings,
)

admin.site.register(Profile)
admin.site.register(SiteSettings)
admin.site.register(SkillCategory)
admin.site.register(Skill)
admin.site.register(Project)
admin.site.register(Experience)
admin.site.register(Education)
admin.site.register(Achievement)
admin.site.register(Resume)
admin.site.register(ContactMessage)
