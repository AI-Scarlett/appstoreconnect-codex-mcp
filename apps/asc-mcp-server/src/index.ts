import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { AscApiClient, AscService, createAppStoreConnectJwt, loadAscConfig, requireApiConfig } from "@asc/asc-core";
import pino from "pino";

const logger = pino({ level: process.env.LOG_LEVEL ?? "info" }, pino.destination(2));
const config = loadAscConfig();
const credentials = requireApiConfig(config);
const client = new AscApiClient({
  tokenProvider: () => createAppStoreConnectJwt(credentials)
});
const service = new AscService(client);

const appIdSchema = {
  type: "object",
  properties: {
    appId: {
      type: "string",
      description: "App Store Connect app ID"
    }
  },
  required: ["appId"],
  additionalProperties: false
} as const;

const appIdLimitSchema = {
  type: "object",
  properties: {
    appId: {
      type: "string",
      description: "App Store Connect app ID"
    },
    limit: {
      type: "number",
      minimum: 1,
      maximum: 200,
      description: "Maximum number of records to return"
    }
  },
  required: ["appId"],
  additionalProperties: false
} as const;

const listAppsSchema = {
  type: "object",
  properties: {
    limit: {
      type: "number",
      minimum: 1,
      maximum: 200,
      description: "Maximum number of apps to return"
    }
  },
  additionalProperties: false
} as const;

const tools = [
  {
    name: "asc.list_apps",
    description: "List App Store Connect apps visible to the configured API key.",
    inputSchema: listAppsSchema
  },
  {
    name: "asc.get_app_status",
    description: "Get App Store Connect app metadata for one app.",
    inputSchema: appIdSchema
  },
  {
    name: "asc.list_app_versions",
    description: "List App Store versions for one app.",
    inputSchema: appIdLimitSchema
  },
  {
    name: "asc.get_latest_version",
    description: "Get the newest App Store version record for one app.",
    inputSchema: appIdSchema
  },
  {
    name: "asc.list_builds",
    description: "List builds for one app.",
    inputSchema: appIdLimitSchema
  },
  {
    name: "asc.get_latest_build",
    description: "Get the newest build for one app.",
    inputSchema: appIdSchema
  },
  {
    name: "asc.list_review_submissions",
    description: "List review submissions for one app.",
    inputSchema: appIdLimitSchema
  },
  {
    name: "asc.get_beta_review_status",
    description: "List beta app review submissions for one app.",
    inputSchema: appIdLimitSchema
  },
  {
    name: "asc.get_status_snapshot",
    description: "Get app metadata, latest version, latest build, and review states for one app.",
    inputSchema: appIdSchema
  }
] as const;

const server = new Server(
  {
    name: "appstoreconnect-codex-mcp",
    version: "0.1.0"
  },
  {
    capabilities: {
      tools: {}
    }
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: [...tools] }));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    const result = await callTool(name, args ?? {});
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2)
        }
      ]
    };
  } catch (error) {
    logger.error({ error, tool: name }, "MCP tool failed");
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: error instanceof Error ? error.message : "Unknown MCP tool error"
        }
      ]
    };
  }
});

async function callTool(name: string, args: Record<string, unknown>): Promise<unknown> {
  const appId = typeof args.appId === "string" ? args.appId : undefined;
  const limit = typeof args.limit === "number" ? args.limit : undefined;

  switch (name) {
    case "asc.list_apps":
      return service.listApps(limit);
    case "asc.get_app_status":
      return service.getAppStatus(requireAppId(appId));
    case "asc.list_app_versions":
      return service.listAppVersions(requireAppId(appId), limit);
    case "asc.get_latest_version":
      return service.getLatestVersion(requireAppId(appId));
    case "asc.list_builds":
      return service.listBuilds(requireAppId(appId), limit);
    case "asc.get_latest_build":
      return service.getLatestBuild(requireAppId(appId));
    case "asc.list_review_submissions":
      return service.listReviewSubmissions(requireAppId(appId), limit);
    case "asc.get_beta_review_status":
      return service.getBetaReviewStatus(requireAppId(appId), limit);
    case "asc.get_status_snapshot":
      return service.getStatusSnapshot(requireAppId(appId));
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function requireAppId(appId: string | undefined): string {
  if (!appId) {
    throw new Error("appId is required.");
  }

  return appId;
}

const transport = new StdioServerTransport();
await server.connect(transport);
