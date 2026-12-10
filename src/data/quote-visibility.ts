import { quote, type Condition, type Device } from "./devices";

// Only the Get My Price action advances the selling journey to the quote stage.
export function requestedQuote(step: number, device: Device | undefined, storage: string, condition: Condition, promo = "") {
  return step >= 3 && device ? quote(device, storage, condition, promo) : undefined;
}