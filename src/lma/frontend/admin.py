from django.contrib import admin
from frontend.models import Translations, Municipi, WealthValue
from django.db.models import Max


@admin.register(Translations)
class TextAdmin(admin.ModelAdmin):
    fields = [
        "identifier",
        "text",
        "text_es",
        "text_en",
    ]
    # readonly_fields = ["identifier"]
    list_display = [
        "identifier",
        "text",
        "text_es",
        "text_en",
    ]
    change_list_template = "frontend/admin/translations_changelist.html"
    search_fields = (
        "identifier",
        "text",
        "text_es",
        "text_en",
    )


@admin.register(Municipi)
class MunicipiAdmin(admin.ModelAdmin):
    readonly_fields = ("name", "comarca", "provincia", "postal_code", "is_atm")
    fields = ("name", "comarca", "provincia", "postal_code", "is_atm")
    list_display = ("name", "comarca", "provincia", "postal_code", "is_atm")
    search_fields = (
        "name",  # "name__unaccent",  it's required to install the postgres extension
        "comarca",
        "provincia",
        "postal_code",
    )
    list_filter = (
        "comarca",
        "provincia",
    )

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(WealthValue)
class WealthValueAdmin(admin.ModelAdmin):
    fields = [
        "label",
        "label_es",
        "label_en",
        "persons",
        "min_numeric_value",
        "max_numeric_value",
    ]
    list_display = [
        "label",
        "persons",
        "min_numeric_value",
        "max_numeric_value",
    ]
    readonly_fields = [
        "min_numeric_value",
    ]

    def changelist_view(self, request, extra_context=None):
        # Añadir datos al contexto
        extra_context = extra_context or {}

        max_valor_persones = WealthValue.objects.aggregate(max_persons=Max("persons"))[
            "max_persons"
        ]
        max_valor_persones = max(max_valor_persones, 1)
        keys = [WealthValue.get_key_persons(n + 1) for n in range(max_valor_persones)]

        extra_context["tables"] = [
            (key, WealthValue.objects.filter(persons=key).all()) for key in keys
        ]

        return super().changelist_view(request, extra_context=extra_context)
