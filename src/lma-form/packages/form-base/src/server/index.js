export class FormServer {
  constructor(appConfig = {}) {
    console.log("backend: ", import.meta.env.FORM_BACKEND_URL);
    this.formBackendUrl = appConfig.formBackendUrl || import.meta.env.FORM_BACKEND_URL || "http://localhost:3000";
    this.i18nBackendUrl = appConfig.i18nBackendUrl || import.meta.env.I18N_BACKEND_URL || null;
  }

  async getConfig() {
    const response = await fetch(this.formBackendUrl);
    const form_data = await response.json();
    const data = {
      app: {
        formBackendUrl: this.formBackendUrl,
        i18nBackendUrl: this.i18nBackendUrl
      },
      form: form_data
    }
    return data;
  }

  async updateForm(formData) {
    fetch(this.formBackendUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
  }
}
