import type { ComponentType } from "react";
import { Canvas as DenialOfWallet } from "./denial-of-wallet/Canvas";
import { Canvas as FingerprintsForData } from "./fingerprints-for-data/Canvas";
import { Canvas as InstructionsHidingInTheData } from "./instructions-hiding-in-the-data/Canvas";
import { Canvas as TheAgentWithYourKeys } from "./the-agent-with-your-keys/Canvas";
import { Canvas as TheKeyThatNeverExpires } from "./the-key-that-never-expires/Canvas";
import { Canvas as WhoIsThisAgent } from "./who-is-this-agent/Canvas";

/** Each lesson's animated diagram, keyed by lesson id. */
export const CANVASES: Record<string, ComponentType<{ scene: string }>> = {
  "the-key-that-never-expires": TheKeyThatNeverExpires,
  "instructions-hiding-in-the-data": InstructionsHidingInTheData,
  "denial-of-wallet": DenialOfWallet,
  "the-agent-with-your-keys": TheAgentWithYourKeys,
  "who-is-this-agent": WhoIsThisAgent,
  "fingerprints-for-data": FingerprintsForData,
};
