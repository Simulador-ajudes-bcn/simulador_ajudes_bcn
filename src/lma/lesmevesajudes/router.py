class LmaSchemaRouter:
    # Apps con datos locales/específicos del entorn
    # Per aplicar les migracions quan no pertanyen a les taules específiques (default):
    # python manage.py migrate frontend --database=shared
    # I després sempre pots fer: python manage.py migrate per registrar a la taula migracions.
    environment_specific_apps = ["django_migrations", "dashboard", "storage"]

    def db_for_read(self, model, **hints):
        if model._meta.app_label in self.environment_specific_apps:
            return "default"
        return "shared"

    def db_for_write(self, model, **hints):
        if model._meta.app_label in self.environment_specific_apps:
            return "default"
        return "shared"

    def allow_relation(self, obj1, obj2, **hints):
        return True

    def allow_migrate(self, db, app_label, model_name=None, **kwargs):
        if app_label in self.environment_specific_apps:
            return db == "default"
        return db == "shared"
