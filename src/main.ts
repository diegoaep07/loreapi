import express from "express";
import type { Express, Request, Response } from "express";
import { person, group, universes } from "loredata";
import type { UniverseMeta } from "loredata";

const app: Express = express();
const SERVER_PORT: number = 8080;

function userRequestedUniverse(
  id: string | string[] | undefined,
): UniverseMeta | undefined {
  return universes().filter((universe) => universe.id === id)[0];
}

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
