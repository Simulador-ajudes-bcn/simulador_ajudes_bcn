from django.contrib import admin
from frontend.models import Translations


@admin.register(Translations)
class TextAdmin(admin.ModelAdmin):
    fields = [
        "identifier",
        "text",
        "text_es",
    ]
    readonly_fields = ["identifier"]
    list_display = [
        "identifier",
        "text",
        "text_es",
    ]
    change_list_template = "frontend/admin/translations_changelist.html"
    search_fields = (
        "identifier",
        "text",
        "text_es",
    )

    def has_add_permission(self, request):
        return False
