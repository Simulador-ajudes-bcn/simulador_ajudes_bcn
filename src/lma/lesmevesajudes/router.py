class LmaSchemaRouter:
    # Apps con datos locales/específicos del entorno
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
