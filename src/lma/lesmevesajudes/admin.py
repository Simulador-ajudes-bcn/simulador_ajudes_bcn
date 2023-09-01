from django.contrib import admin
from django.contrib.auth.models import Group


admin.site.site_header = "Les meves ajudes"
admin.site.site_title = "Les meves ajudes"

admin.site.unregister(Group)
