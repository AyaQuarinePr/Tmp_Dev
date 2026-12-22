import { config } from "../config.js";

export function displayBanner() {
  console.log("================================");
  console.log(`  ${config.name}`);
  console.log(`  Version ${config.version}`);
  console.log("================================");
}
