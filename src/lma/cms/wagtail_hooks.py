from django.templatetags.static import static
from django.utils.html import format_html
from wagtail.admin.panels import FieldPanel
from wagtail.snippets.models import register_snippet
from wagtail.snippets.views.snippets import SnippetViewSet
from cms.models import BenefitCategory, BenefitOrganizationManager
from wagtail import hooks


@hooks.register("insert_global_admin_js", order=100)
def global_admin_js():
    js_scripts = [
        static("js/wagtail_admin.js"),
        static("js/turndown.min.js"),
        static("js/turndown-plugin-gfm.min.js"),
        static("js/purify.min.js"),
    ]
    script_tags = "".join('<script src="{}"></script>' for _ in range(len(js_scripts)))
    return format_html(script_tags, *js_scripts)


@register_snippet
class TagsSnippetViewSet(SnippetViewSet):
    panels = [
        FieldPanel("name"),
        FieldPanel("name_es"),
        FieldPanel("name_en"),
    ]  # only show the name field
    model = BenefitCategory
    icon = "tag"
    add_to_admin_menu = True
    menu_label = "Categories d'ajudes"
    menu_order = 200  # will put in 3rd place (000 being 1st, 100 2nd)
    list_display = ["name", "slug"]
    search_fields = ("name",)


@register_snippet
class OrganizationAdmin(SnippetViewSet):
    list_display = ("name",)
    search_fields = ("name",)
    panels = [FieldPanel("name")]  # only show the name field
    model = BenefitOrganizationManager
    icon = "tag"
    add_to_admin_menu = True
    menu_label = "Organismes gestors"
    menu_order = 210  # will put in 3rd place (000 being 1st, 100 2nd)
