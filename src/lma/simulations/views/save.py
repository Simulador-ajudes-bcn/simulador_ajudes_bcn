import io
from django.http.response import FileResponse
from django.views import View
from django.core.management.commands.dumpdata import Command as DumpDataCommand
from django.core.management import call_command


class SaveBenefitsView(View):
    def get(self, request, *args, **kwargs):
        buffer = io.StringIO()
        command = DumpDataCommand(stdout=buffer)
        call_command(command, "simulations.Benefit", format="yaml")
        buffer.seek(0)

        return FileResponse(
            io.BytesIO(bytes(buffer.read().encode("utf8"))),
            as_attachment=True,
            filename=f"benefits.yaml",
        )
