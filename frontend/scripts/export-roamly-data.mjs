import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { destinations } from "../src/data/destinations.js";
import { packages } from "../src/data/packages.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const outputDirectory = path.join(__dirname, "../exports");

if (!fs.existsSync(outputDirectory)) {
  fs.mkdirSync(outputDirectory, { recursive: true });
}

const destinationData = destinations.map((destination) => ({
  ...destination,
  places: destination.places.map((place) => ({
    name: place.name,
    image: place.image,
    description: place.description,
  })),
}));

const packageData = packages.map((travelPackage) => ({
  ...travelPackage,
  durationPrices: travelPackage.durationOptions.map((duration) => ({
    duration,
    pricePerPerson: travelPackage.pricePerPerson[duration],
  })),
}));

fs.writeFileSync(
  path.join(outputDirectory, "destinations.json"),
  JSON.stringify(destinationData, null, 2),
  "utf-8"
);

fs.writeFileSync(
  path.join(outputDirectory, "packages.json"),
  JSON.stringify(packageData, null, 2),
  "utf-8"
);

console.log("ROAMLY data export completed!");
console.log(`Destinations exported: ${destinationData.length}`);
console.log(`Packages exported: ${packageData.length}`);
console.log(`Output directory: ${outputDirectory}`);
