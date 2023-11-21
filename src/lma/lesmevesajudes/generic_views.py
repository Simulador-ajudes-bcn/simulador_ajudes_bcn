import io
from django.http.response import FileResponse
from django.views import View
from django.core.management.commands.dumpdata import Command as DumpDataCommand
from django.core.management import call_command
import django.template.loader as loader
from weasyprint import HTML as pdf_from_html
from django.http import HttpResponse


class ExportView(View):
    model = None
    filename = None

    def get_model(self, request, *args, **kwargs):
        return self.model

    def get_filename(self, request, *args, **kwargs):
        return self.filename

    def get(self, request, *args, **kwargs):
        buffer = io.StringIO()
        command = DumpDataCommand(stdout=buffer)
        call_command(command, self.get_model(request, *args, **kwargs), format="yaml")
        buffer.seek(0)

        return FileResponse(
            io.BytesIO(bytes(buffer.read().encode("utf8"))),
            as_attachment=True,
            filename=f"{self.get_filename(request, *args, **kwargs)}.yaml",
        )


class PdfView(View):
    template_name = None
    allow_html = False

    def get_object_path(self, os_path):
        return f"file://{os_path}"

    def get_pdf_from_html(self, template_name, context, filename, as_html=False):
        template = loader.get_template(template_name)
        content = template.render(context)

        if as_html:
            return HttpResponse(content)

        pdf = pdf_from_html(string=content.encode("utf-8"))
        response = HttpResponse(pdf.write_pdf(), content_type="application/pdf")
        response["Content-Disposition"] = f'filename="{filename}.pdf"'
        return response

    def get_context(self, request, *args, **kwargs):
        # logo_path = Path(__file__).parent.joinpath(
        #     "static/images/logo-transparent.png"
        # )
        # logo = self.get_object_path(logo_path)
        return dict()

    def get_filename(self, request, *args, **kwargs):
        return "file"

    def get_allow_html(self, request, *args, **kwargs):
        return self.allow_html

    def get(self, request, *args, **kwargs) -> HttpResponse:
        template_name = self.template_name
        template_context = self.get_context(request, *args, **kwargs)
        filename = self.get_filename(request, *args, **kwargs)
        allow_html = self.get_allow_html(request, *args, **kwargs)

        return self.get_pdf_from_html(
            template_name=template_name,
            context=template_context,
            filename=filename,
            as_html=allow_html and "html" in request.GET.keys(),
        )
