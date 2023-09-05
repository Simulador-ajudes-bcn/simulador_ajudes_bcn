import json
from simulations.models import Benefit


def split_key(val):
    keys = ["import", "amount", "title", "link"]
    values = [(val[: -(len(k) + 1)], k) for k in keys if val.endswith(k)]
    assert len(values) == 1
    return values[0]


trans_fields = {"import": "amount", "link": "url"}

trans_benefits = {
    # 'EG_233_mensual': "EG_233",
    # 'GE_051_01_mensual': "GE_051_01",
    # 'GE_051_02_mensual': "GE_051_02",
    # 'TA_02_00_00': "TA_02_00",
    # 'GE_051_00_mensual': "GE_051",
    # 'GG_270_mensual': "GG_270",
    # 'AE_230_mensual': "AE_230",
    # 'GE_051_03_mensual': "GE_051_03",
    # 'RE_03_00': "RE_03_00_00",
    # 'AE_230_01_mensual': "AE_230_01",
    # 'GE_051_04_mensual': "GE_051_04",
    "AE_230": "AE_230_mensual",
    "EG_233": "EG_233_mensual",
    "GE_051": "GE_051_mensual",
    "GE_051_00_mensual": "GE_051_mensual",
    "GG_270": "GG_270_mensual",
    "RE_03_00": "RE_03_00_00",
}


values = json.loads(open("/home/alfred/Desktop/ajudes.json").read())
result = {}
for lang, entries in values.items():
    for key, text in entries.items():
        benefit, field = split_key(key)
        print(benefit)
        benefit = trans_benefits.get(benefit, benefit)
        field = trans_fields.get(field, field)
        instance = Benefit.objects.get(code=benefit)
        field = field if lang == "ca" else f"{field}_{lang}"
        print(benefit, field, text)
        setattr(instance, field, text)
        instance.save()
