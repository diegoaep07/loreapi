import express from "express";
import type { Express, Request, Response, NextFunction } from "express";
import { person, group, universes } from "loredata";
import type { UniverseMeta } from "loredata";
import { env, uptime } from "node:process";
import {
  getRandomUniverse,
  userRequestedUniverse,
  invalidUniverse,
  handleInvalidSize,
} from "./helpers.js";

const app: Express = express();
const SERVER_PORT: string | number = env.PORT || 8080;

const IP_TIMESTAMP = new Map();
const IP_REQUESTS = new Map();

const MAX_REQUEST_NUMBER: number = 5;
const ELAPSED_TIME_FOR_REQUESTS: number = 60000;

app.use((req: Request, res: Response, next: NextFunction): void => {
  console.log(
    `[${Date.now()}]: ${req.method} request to ${req.path} from ${req.ip}.`,
  );

  const LAST_REQUEST_TIMESTAMP: number | undefined = IP_TIMESTAMP.get(req.ip);

  if (
    LAST_REQUEST_TIMESTAMP !== undefined &&
    Date.now() - LAST_REQUEST_TIMESTAMP < ELAPSED_TIME_FOR_REQUESTS &&
    IP_REQUESTS.get(req.ip) >= MAX_REQUEST_NUMBER
  ) {
    res.status(429).json({
      message: `You exceded the ${MAX_REQUEST_NUMBER} Requests Per ${ELAPSED_TIME_FOR_REQUESTS} Seconds Limit.`,
    });
    return;
  }

  IP_TIMESTAMP.set(req.ip, Date.now());
  IP_REQUESTS.set(req.ip, (IP_REQUESTS.get(req.ip) || 0) + 1);

  if (IP_REQUESTS.get(req.ip) === 1) {
    setTimeout(() => {
      IP_REQUESTS.set(req.ip, undefined);
    }, ELAPSED_TIME_FOR_REQUESTS);
  }
  next();
});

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
