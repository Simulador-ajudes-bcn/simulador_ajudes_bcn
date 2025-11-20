from django.core.management.base import BaseCommand
import json
from wagtail.models import Locale
from cms.models.benefit import BenefitPage


class Command(BaseCommand):
    def handle(self, *args, **options):
        with open("ayuda_content.json") as f:
            data = json.loads(f.read())
            english_locale = Locale.objects.get(language_code="en")

            for item in data:
                title = item.get("title")
                title_en = item.get("title_en")

                try:
                    # Buscar página por título y locale inglés
                    page = BenefitPage.objects.filter(
                        title=title, locale=english_locale
                    ).first()

                    if page:
                        # Verificar si es alias
                        if page.alias_of_id:
                            # Crear nueva página basada en el original
                            original_page = page.alias_of
                            new_page = BenefitPage(
                                title=page.title,
                                slug=f"{page.slug}-copy",
                                alternative_title=item.get("title_en"),
                                intro=item.get("summary"),
                                description=item.get("description"),
                                sheet=item.get("requirements"),
                                more_info=item.get("more_info"),
                                locale=page.locale,
                                depth=page.depth,
                                path=page.path,
                            )

                            # Mantener la estructura del árbol
                            parent = page.get_parent()
                            new_page = parent.add_child(instance=new_page)

                            # Eliminar el alias original
                            page.delete()

                            page = new_page
                        else:
                            # Actualizar página normal
                            page.alternative_title = item.get("title_en")
                            page.intro = item.get("summary")
                            page.description = item.get("description")
                            page.sheet = item.get("requirements")
                            page.more_info = item.get("more_info")

                        page.save_revision().publish()

                    else:
                        print(f"❌ No encontrada: {title}")

                except Exception as e:
                    print(f"❌ Error con {title}: {str(e)}")
