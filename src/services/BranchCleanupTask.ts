import { GitApi } from "azure-devops-node-api/GitApi";
import { GitRefUpdate, GitRefUpdateResult } from "azure-devops-node-api/interfaces/GitInterfaces";

export class BranchCleanupTask {
  constructor(
    private gitApi: GitApi,
    private project: string,
    private repoId: string,
    private dryRun: boolean,
    private branchAge: number,
  ) {}

  async execute() {
    const branches = await this.gitApi.getBranches(this.repoId, this.project);
    const now = new Date();

    for (const branch of branches) {
      const lastCommitDate = new Date(branch.commit?.committer?.date!);
      const ageInDays = Math.floor((now.getTime() - lastCommitDate.getTime()) / (1000 * 60 * 60 * 24));

      if (ageInDays >= this.branchAge) {
        if (this.dryRun) {
          console.log(`[Dry Run] Branch ${branch.name} would be deleted (age: ${ageInDays} days).`);
        } else {
          await this.deleteBranch(branch.name!);
          console.log(`Branch ${branch.name} deleted (age: ${ageInDays} days).`);
        }
      } else {
        console.log(`Branch ${branch.name} ignored (age: ${ageInDays} days).`);
      }
    }
  }

  private async deleteBranch(branchName: string) {
    const refName = `refs/heads/${branchName}`; // Full reference name of the branch
    const refUpdate: GitRefUpdate = {
      name: refName,
      oldObjectId: "0000000000000000000000000000000000000000", // Indicates deletion
    };

    const refUpdateResult: GitRefUpdateResult[] = await this.gitApi.updateRefs([refUpdate], this.repoId, this.project);

    // Check the result of the operation
    if (refUpdateResult[0].success) {
      console.log(`Branch ${branchName} successfully deleted.`);
    } else {
      console.error(`Error deleting branch ${branchName}: ${refUpdateResult[0].customMessage}`);
    }
  }
}
