import type { Request, Response } from 'express'
import type { UniverseMeta } from 'loredata'
import { universes } from 'loredata'
// Groups configuration
const MAX_GROUP_SIZE: number = 10;

function isValidSize(size: number): boolean {
  if (size > 0 && size <= MAX_GROUP_SIZE) {
    return true;
  }

  return false;
}

// Handle invalid size parameter on group or other endpoints
 export function handleInvalidSize(size: number, res: Response): boolean {
  if (!isValidSize(size)) {
    res.status(400).json({
      message: `The size parameter must be more than 0 and less than or equal to ${MAX_GROUP_SIZE}`,
    });
    return true;
  }

  return false;
}

// Used when the requested universe is undefined or evaluated as invalid
export function invalidUniverse(res: Response): void {
  res.status(400).json({
    message: "The Requested Universe doesn't exists.",
  });
}

// Reurns a random universe
export function getRandomUniverse(): UniverseMeta {
  const allUniverses: UniverseMeta[] = universes();
  let random =
    allUniverses[Math.round(Math.random() * (allUniverses.length - 1))];

  while (random === undefined) {
    random = allUniverses[Math.round(Math.random() * (allUniverses.length - 1))]
  }

  return random;
}

// Returns all the data from the universe-id the user requested
export function userRequestedUniverse(
  id: string | string[] | undefined,
): UniverseMeta | undefined {
  return universes().filter((universe) => universe.id === id)[0];
}
