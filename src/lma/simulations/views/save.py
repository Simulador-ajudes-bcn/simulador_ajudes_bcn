from lesmevesajudes.generic_views import ExportView


class SaveBenefitsView(ExportView):
    filename = "benefits"
    model = "simulations.Benefit"
