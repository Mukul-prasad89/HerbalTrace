"use client";

import React from "react";

export function BatchTimeline({ batchId }: { batchId: string }) {
  return (
    <div className="text-sm text-muted-foreground">
      Timeline for batch {batchId}
    </div>
  );
}