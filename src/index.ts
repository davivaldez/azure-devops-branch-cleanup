import { AzureDevOpsClient } from "./services/AzureDevOpsClient";
import { BranchCleanupTask } from "./services/BranchCleanupTask";

async function main() {
  const organizationUrl = process.env.AZURE_DEVOPS_URL!;
  const token = process.env.AZURE_DEVOPS_TOKEN!;
  const project = process.env.AZURE_DEVOPS_PROJECT!;
  const repoId = process.env.AZURE_DEVOPS_REPO_ID!;
  const dryRun = process.env.INPUT_DRYRUN === "true";
  const branchAge = parseInt(process.env.INPUT_BRANCHAGE || "30", 10);

  // Connect to Azure DevOps
  const client = new AzureDevOpsClient(organizationUrl, token);
  await client.connect();
  const gitApi = await client.getGitApi();

  // Execute branch cleanup
  const task = new BranchCleanupTask(gitApi, project, repoId, dryRun, branchAge);
  await task.execute();
}

main().catch(console.error);
