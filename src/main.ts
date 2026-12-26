import express from "express";
import type { Express, Request, Response } from "express";
import { person, group, universes } from "loredata";

const app: Express = express();
const SERVER_PORT: number = 8080;

app.get("/persona/:universe/", (req: Request, res: Response): void => {
  const userRequestedUniverse = universes().filter(
    (universe) => universe.id === req.params.universe,
  );

  if (
    userRequestedUniverse.length === 0 ||
    userRequestedUniverse[0] === undefined
  ) {
    res.json("User Requested Universe doesn't exists");
  } else {
    res.json(person({ universe: userRequestedUniverse[0].id }));
  }
});

app.listen(SERVER_PORT, (): void => {
  console.log("Server running on port ", SERVER_PORT);
});
