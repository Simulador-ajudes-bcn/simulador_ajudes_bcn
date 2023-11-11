import io
from django.http.response import FileResponse
from django.views import View
from django.core.management.commands.dumpdata import Command as DumpDataCommand
from django.core.management import call_command


class ExportView(View):
    model = None
    filename = None

    def get(self, request, *args, **kwargs):
        buffer = io.StringIO()
        command = DumpDataCommand(stdout=buffer)
        call_command(command, self.model, format="yaml")
        buffer.seek(0)

        return FileResponse(
            io.BytesIO(bytes(buffer.read().encode("utf8"))),
            as_attachment=True,
            filename=f"{self.filename}.yaml",
        )
