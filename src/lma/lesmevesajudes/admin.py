from django.contrib import admin
from django.contrib.auth.models import Group
from wagtail.images.models import Image
from wagtail.documents.models import Document
from taggit.models import Tag


admin.site.site_header = "Les meves ajudes"
admin.site.site_title = "Les meves ajudes"

admin.site.unregister(Group)
admin.site.unregister(Image)
admin.site.unregister(Document)
admin.site.unregister(Tag)
