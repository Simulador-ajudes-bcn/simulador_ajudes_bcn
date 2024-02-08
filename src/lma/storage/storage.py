from . import models
from .idgenerator import encode_hashid, decode_hashid


def recover(simulation_hashid):
    try:
        return models.Simulations.objects.get(pk=decode_hashid(simulation_hashid))
    except models.Simulations.DoesNotExist:
        return None


def store(form_data, result, parent_simulation_hashid=None, attached_data=None):
    parent = recover(parent_simulation_hashid) if parent_simulation_hashid else None
    instance = models.Simulations.objects.create(
        simulation=form_data, result=result, parent=parent, attached_data=attached_data
    )
    return instance, encode_hashid(instance.id)
