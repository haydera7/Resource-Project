export const PUSH_PROVIDER = Symbol('PUSH_PROVIDER');

export interface PushMessage {
  tokens: string[];
  title: string;
  body: string;
  data: Record<string, string>;
}

export interface PushSendResult {
  successCount: number;
  failedCount: number;
  invalidTokens: string[];
  errorMessage?: string;
}

export interface PushProvider {
  sendMulticast(message: PushMessage): Promise<PushSendResult>;
}
