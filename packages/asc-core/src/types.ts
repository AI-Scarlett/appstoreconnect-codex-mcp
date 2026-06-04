export type JsonApiResource<TAttributes = Record<string, unknown>, TRelationships = Record<string, unknown>> = {
  id: string;
  type: string;
  attributes?: TAttributes;
  relationships?: TRelationships;
};

export type JsonApiListResponse<T = JsonApiResource> = {
  data: T[];
  links?: {
    self?: string;
    next?: string;
  };
  meta?: Record<string, unknown>;
};

export type JsonApiSingleResponse<T = JsonApiResource> = {
  data: T;
  links?: {
    self?: string;
  };
};

export type AppResource = JsonApiResource<{
  name?: string;
  bundleId?: string;
  sku?: string;
  primaryLocale?: string;
}>;

export type AppStoreVersionResource = JsonApiResource<{
  platform?: string;
  versionString?: string;
  appStoreState?: string;
  copyright?: string;
  earliestReleaseDate?: string;
  releaseType?: string;
  usesIdfa?: boolean;
}>;

export type BuildResource = JsonApiResource<{
  version?: string;
  uploadedDate?: string;
  processingState?: string;
  expired?: boolean;
  minOsVersion?: string;
}>;

export type ReviewSubmissionResource = JsonApiResource<{
  platform?: string;
  state?: string;
  submittedDate?: string;
}>;

export type BetaReviewSubmissionResource = JsonApiResource<{
  betaReviewState?: string;
  submittedDate?: string;
}>;

export type StatusSnapshot = {
  app: AppResource;
  latestVersion: AppStoreVersionResource | null;
  latestBuild: BuildResource | null;
  reviewSubmissions: ReviewSubmissionResource[];
  betaReviewStatus: BetaReviewSubmissionResource[];
};
