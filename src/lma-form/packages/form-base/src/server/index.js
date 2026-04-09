function normalizeText(text) {
  if (typeof text !== "string") return text;
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export class FormServer {
  constructor(appConfig = {}) {
    this.formBackendUrl =
      appConfig.formBackendUrl ||
      import.meta.env.FORM_BACKEND_URL ||
      "http://localhost:3000";
    this.i18nBackendUrl =
      appConfig.i18nBackendUrl || import.meta.env.I18N_BACKEND_URL || null;
    console.log(this.formBackendUrl, this.i18nBackendUrl);
  }

  async getConfig() {
    const response = await fetch(this.formBackendUrl);
    const form_data = await response.json();
    const data = {
      app: {
        formBackendUrl: this.formBackendUrl,
        i18nBackendUrl: this.i18nBackendUrl,
      },
      form: form_data,
    };
    return data;
  }

  async updateForm(formData) {
    const response = await fetch(this.formBackendUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    return await response.json();
  }

  async getI18N(language = null) {
    if (!this.i18nBackendUrl) {
      throw new Error("i18nBackendUrl is not configured");
    }
    let url = this.i18nBackendUrl;
    if (language !== null) {
      url = this.i18nBackendUrl.endsWith("/")
        ? `${this.i18nBackendUrl}${language}`
        : `${this.i18nBackendUrl}/${language}`;
    }
    const response = await fetch(url);
    return await response.json();
  }
}
