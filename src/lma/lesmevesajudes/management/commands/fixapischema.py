from django.core.management.base import BaseCommand
import yaml


class Command(BaseCommand):
    requires_migrations_checks = False

    def insert_after(self, content, after, key, value):
        dict_keys = list(content.keys())
        dict_keys.insert(dict_keys.index(after) + 1, key)
        content[key] = value
        return {k: content[k] for k in dict_keys}

    def add_arguments(self, parser):
        parser.add_argument("file", help="")

    def handle(self, *args, **options):
        print(f"Changing {options['file']}")
        content = yaml.load(open(options["file"]), Loader=yaml.Loader)

        del content["paths"]["/lesmevesajudes/simulations/{id}"]["get"]["parameters"][
            0
        ]["deprecated"]
        del content["paths"]["/lesmevesajudes/simulations/{id}"]["get"]["parameters"][
            0
        ]["allowEmptyValue"]

        content["basePath"] = "/"
        content = self.insert_after(content, "info", "host", "127.0.0.1:3001")
        content = self.insert_after(content, "basePath", "schemes", ["http"])

        with open(options["file"], "w") as f:
            f.write(yaml.dump(content, Dumper=yaml.Dumper, sort_keys=False))
