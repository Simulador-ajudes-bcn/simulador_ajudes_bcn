from django.template import Library
from django import template
from django.utils.translation import get_language


register = Library()


@register.simple_tag
def xdebug(obj, *args):
    # It is useful for debugging on templates: {% xdebug field "field on form 2" %}
    return obj


@register.simple_tag
def dict_key(dict_obj, key):
    """
    Obté la traducció d'una key
    Uso: {% dict_key the_dict 'welcome' %}
    """
    return dict_obj.get(key, key)


@register.simple_tag(takes_context=True)
def trans(context, key):
    """
    Obté la traducció d'una key
    Uso: {% trans 'welcome' as texto_bienvenida %}
    """
    translations = context.get("translations", {})
    if key not in translations.keys():
        return f"[trans:{key}]"
    lang = get_language()[:2]
    return translations[key][lang]


@register.simple_tag
def trans_tag(tag):
    lang = get_language()[:2]
    if lang == "ca":
        return tag.name
    value = getattr(tag, f"name_{lang}")
    return value if value else tag.name


@register.simple_tag
def trans_prop(obj, prop="name"):
    lang = get_language()[:2]
    if lang == "ca":
        return getattr(obj, prop)
    value = getattr(obj, f"{prop}_{lang}")
    return value


@register.simple_tag
def trans_dict(obj, prop="name"):
    lang = get_language()[:2]
    d = dict(obj)
    key = prop if lang == "ca" else f"{prop}_{lang}"
    return d.get(key)
