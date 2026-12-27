import express from "express";
import type { Express, Request, Response } from "express";
import { person, group, universes } from "loredata";
import type { UniverseMeta } from "loredata";

const app: Express = express();
const SERVER_PORT: number = 8080;

// Reurns a random universe
function getRandomUniverse(): UniverseMeta | undefined {
  const allUniverses: UniverseMeta[] = universes();
  return allUniverses[Math.round(Math.random() * allUniverses.length)];
}

// Returns all the data from the universe-id the user requested
function userRequestedUniverse(
  id: string | string[] | undefined,
): UniverseMeta | undefined {
  return universes().filter((universe) => universe.id === id)[0];
}

// GET a random persona from a random universe
app.get("/persona", (req: Request, res: Response): void => {
  const randomUniverse: UniverseMeta | undefined = getRandomUniverse();
  if (randomUniverse === undefined) {
    res.status(500).json({ message: "An error ocurred on the server" });
  } else {
    res.status(200).json(person({ universe: randomUniverse.id }));
  }
});

// GET a random persona from an specified universe
app.get("/persona/:universe", (req: Request, res: Response): void => {
  const requestedUniverse: UniverseMeta | undefined = userRequestedUniverse(
    req.params.universe,
  );

  if (requestedUniverse !== undefined) {
    res.status(200).json(person({ universe: requestedUniverse.id }));
  } else {
    res.status(400).json({
      message: "The Requested Universe doesn't exists.",
    });
  }
});

// GET a fixed persona from the specified universe
app.get("/persona/:universe/:seed", (req: Request, res: Response): void => {
  const requestedUniverse: UniverseMeta | undefined = userRequestedUniverse(
    req.params.universe,
  );

  if (requestedUniverse !== undefined) {
    if (!isNaN(Number(req.params.seed))) {
      res.status(200).json(
        person({
          universe: requestedUniverse.id,
          seed: Number(req.params.seed),
        }),
      );
    } else {
      res.status(400).json({
        message: "The Seed Parameter must be a Number",
      });
    }
  } else {
    res.status(400).json({
      message: "The Requested Universe doesn't exists",
    });
  }
});

app.listen(SERVER_PORT, (): void => {
  console.log("Server running on port ", SERVER_PORT);
});
