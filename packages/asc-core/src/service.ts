import type { AscApiClient } from "./client.js";
import { AscApiError } from "./errors.js";
import type {
  AppResource,
  AppStoreVersionResource,
  BetaReviewSubmissionResource,
  BuildResource,
  ReviewSubmissionResource,
  StatusSnapshot
} from "./types.js";

export class AscService {
  constructor(private readonly client: AscApiClient) {}

  listApps(limit = 100): Promise<AppResource[]> {
    return this.client.getList<AppResource>("/v1/apps", { limit });
  }

  getAppStatus(appId: string): Promise<AppResource> {
    return this.client.getSingle<AppResource>(`/v1/apps/${encodeURIComponent(appId)}`);
  }

  listAppVersions(appId: string, limit = 100): Promise<AppStoreVersionResource[]> {
    return this.client.getList<AppStoreVersionResource>(`/v1/apps/${encodeURIComponent(appId)}/appStoreVersions`, {
      sort: "-createdDate",
      limit
    });
  }

  async getLatestVersion(appId: string): Promise<AppStoreVersionResource | null> {
    const versions = await this.listAppVersions(appId, 1);
    return versions[0] ?? null;
  }

  listBuilds(appId: string, limit = 100): Promise<BuildResource[]> {
    return this.client.getList<BuildResource>("/v1/builds", {
      "filter[app]": appId,
      sort: "-uploadedDate",
      limit
    });
  }

  async getLatestBuild(appId: string): Promise<BuildResource | null> {
    const builds = await this.listBuilds(appId, 1);
    return builds[0] ?? null;
  }

  listReviewSubmissions(appId: string, limit = 100): Promise<ReviewSubmissionResource[]> {
    return this.client.getList<ReviewSubmissionResource>("/v1/reviewSubmissions", {
      "filter[app]": appId,
      limit
    });
  }

  async getBetaReviewStatus(appId: string, limit = 20): Promise<BetaReviewSubmissionResource[]> {
    const builds = await this.listBuilds(appId, limit);
    const statuses = await Promise.all(builds.map((build) => this.getBuildBetaReviewSubmission(build.id)));
    return statuses.filter((status): status is BetaReviewSubmissionResource => status !== null);
  }

  async getStatusSnapshot(appId: string): Promise<StatusSnapshot> {
    const [app, latestVersion, latestBuild, reviewSubmissions, betaReviewStatus] = await Promise.all([
      this.getAppStatus(appId),
      this.getLatestVersion(appId),
      this.getLatestBuild(appId),
      this.listReviewSubmissions(appId, 20),
      this.getBetaReviewStatus(appId, 20)
    ]);

    return {
      app,
      latestVersion,
      latestBuild,
      reviewSubmissions,
      betaReviewStatus
    };
  }

  private async getBuildBetaReviewSubmission(buildId: string): Promise<BetaReviewSubmissionResource | null> {
    try {
      return await this.client.getSingle<BetaReviewSubmissionResource>(`/v1/builds/${encodeURIComponent(buildId)}/betaAppReviewSubmission`);
    } catch (error) {
      if (error instanceof AscApiError && error.status === 404) {
        return null;
      }

      throw error;
    }
  }
}
