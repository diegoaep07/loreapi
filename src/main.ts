import express from "express";
import type { Express, Request, Response } from "express";
import { person, group, universes } from "loredata";
import type { UniverseMeta } from "loredata";
import { env, uptime } from "node:process";

const app: Express = express();
const SERVER_PORT: string | number = env.PORT || 8080;

// Groups configuration
const MAX_GROUP_SIZE: number = 10;

function isValidSize(size: number): boolean {
  if (size > 0 && size <= MAX_GROUP_SIZE) {
    return true;
  }

  return false;
}

// Handle invalid size parameter on group or other endpoints
function handleInvalidSize(size: number, res: Response): boolean {
  if (!isValidSize(size)) {
    res.status(400).json({
      message: `The size parameter must be more than 0 and less than or equal to ${MAX_GROUP_SIZE}`,
    });
    return true;
  }

  return false;
}

// Used when the requested universe is undefined or evaluated as invalid
function invalidUniverse(res: Response): void {
  res.status(400).json({
    message: "The Requested Universe doesn't exists.",
  });
}

// Reurns a random universe
function getRandomUniverse(): UniverseMeta {
  const allUniverses: UniverseMeta[] = universes();
  let random =
    allUniverses[Math.round(Math.random() * (allUniverses.length - 1))];

  while (random === undefined) {
    random = allUniverses[Math.round(Math.random() * (allUniverses.length - 1))]
  }

  return random;
}

// Returns all the data from the universe-id the user requested
function userRequestedUniverse(
  id: string | string[] | undefined,
): UniverseMeta | undefined {
  return universes().filter((universe) => universe.id === id)[0];
}

app.get("/health", (req: Request, res: Response): void => {
  res.status(200).json({ status: "ok", uptime: uptime() });
});

// GET a random persona from a random universe
app.get("/persona", (req: Request, res: Response): void => {
  const randomUniverse: UniverseMeta = getRandomUniverse();

  res.status(200).json(person({ universe: randomUniverse.id }));
});

// GET a random persona from an specified universe
app.get("/persona/:universe", (req: Request, res: Response): void => {
  const requestedUniverse: UniverseMeta | undefined = userRequestedUniverse(
    req.params.universe,
  );

  if (requestedUniverse === undefined) {
    invalidUniverse(res);
    return;
  }

  res.status(200).json(person({ universe: requestedUniverse.id }));
});

// GET a fixed persona from the specified universe
app.get("/persona/:universe/:seed", (req: Request, res: Response): void => {
  const requestedUniverse: UniverseMeta | undefined = userRequestedUniverse(
    req.params.universe,
  );

  if (isNaN(Number(req.params.seed))) {
    res.status(400).json({ message: "The Seed Parameter must be a Number." });
    return;
  }

  if (requestedUniverse === undefined) {
    invalidUniverse(res);
    return;
  }

  res.status(200).json(
    person({
      universe: requestedUniverse.id,
      seed: Number(req.params.seed),
    }),
  );
});

// GET a group of 0 < N < 100 personas from a random universe
app.get("/group/:size", (req: Request, res: Response): void => {
  const requestedGroupSize: number = Number(req.params.size);
  const randomUniverse: UniverseMeta = getRandomUniverse();

  if (!handleInvalidSize(requestedGroupSize, res)) {
    res
      .status(200)
      .json(group({ universe: randomUniverse.id, size: requestedGroupSize }));
  }
});

// GET a group of 0 < N < 100 personas from a specified universe
app.get("/group/:universe/:size", (req: Request, res: Response): void => {
  const requestedGroupSize: number = Number(req.params.size);
  const requestedUniverse: UniverseMeta | undefined = userRequestedUniverse(
    req.params.universe,
  );

  if (requestedUniverse === undefined) {
    invalidUniverse(res);
    return;
  }

  if (!handleInvalidSize(requestedGroupSize, res)) {
    res
      .status(200)
      .json(
        group({ universe: requestedUniverse.id, size: requestedGroupSize }),
      );
  }
});

// GET the universes list
app.get("/universes", (req: Request, res: Response): void => {
  res.status(200).json(universes());
});

// 404 Error Handling
app.use((req: Request, res: Response, next) => {
  res.status(404).json({
    message: "Couldn't find that.",
  });
});

app.listen(Number(SERVER_PORT), "0.0.0.0", (): void => {
  console.log("Server running on port ", SERVER_PORT);
});
