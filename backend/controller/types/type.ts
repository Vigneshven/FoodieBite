export type ProvideError = Error & {
  status?: number;
  statusCode?: number;
  code?: string;
  cause?: Error | string;
};
