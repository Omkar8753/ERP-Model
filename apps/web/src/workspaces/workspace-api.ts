import type { WorkspaceApiClient } from "@erp/types";
import api from "../lib/api";

export function createWorkspaceApiClient(): WorkspaceApiClient {
  return {
    get: async <T>(path: string) => {
      const { data } = await api.get<T>(path);
      return data;
    },
    post: async <T>(path: string, body?: unknown) => {
      const { data } = await api.post<T>(path, body);
      return data;
    }
  };
}
