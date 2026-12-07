import type { Response } from "express";

export function sendSSE(res: Response, event: string, data: object) {
  if (res.destroyed || res.writableEnded) {
    return;
  }

  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}
