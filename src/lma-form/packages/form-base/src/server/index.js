export class FormServer {
  constructor(options = {}) {
    this.configUrl = options.configUrl || "http://localhost:3000";
  }

  async getConfig() {
    const response = await fetch(this.configUrl);
    const data = await response.json();
    return data;
  }

  async updateConfig(newConfig) {
    fetch(this.configUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newConfig),
    });
  }
}
