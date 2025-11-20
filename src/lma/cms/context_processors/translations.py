from cms.models.translations import TranslationSettings


def translations_cp(request):
    try:
        translation_settings = TranslationSettings.objects.first()
        strings = translation_settings.translation_strings
        return {
            "translations": {s.value["key"]: dict(s.value.items()) for s in strings}
        }
    except Exception:
        return {}
