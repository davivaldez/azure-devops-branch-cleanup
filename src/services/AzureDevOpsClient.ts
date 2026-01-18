import * as azdev from "azure-devops-node-api";

export class AzureDevOpsClient {
  private connection!: azdev.WebApi;

  constructor(
    private organizationUrl: string,
    private token: string,
  ) {}

  async connect() {
    const authHandler = azdev.getPersonalAccessTokenHandler(this.token);
    this.connection = new azdev.WebApi(this.organizationUrl, authHandler);
  }

  async getGitApi() {
    if (!this.connection) {
      throw new Error("Connection not established. Call connect() first.");
    }
    return this.connection.getGitApi();
  }
}
