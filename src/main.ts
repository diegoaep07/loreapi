import express from "express";
import type { Express, Request, Response, NextFunction } from "express";
import { person, group, universes } from "loredata";
import type { UniverseMeta } from "loredata";
import { env, uptime } from "node:process";
import { getRandomUniverse, userRequestedUniverse, invalidUniverse, handleInvalidSize } from './helpers.js'

const app: Express = express();
const SERVER_PORT: string | number = env.PORT || 8080;

const IP_MAP = new Map()

app.use((req: Request, res: Response, next: NextFunction): void => {
  console.log(`[${Date.now()}]: ${req.method} request to ${req.path} from ${req.ip}.`)

  const last_request_timestamp = IP_MAP.get(req.ip)

  if (last_request_timestamp === undefined) {
    IP_MAP.set(req.ip, Date.now())
    next()
    return;
  }

  if(Date.now() - last_request_timestamp < 60000) {
    res.status(429).json({
      message: "Exceded the Rate Limit of 1 RPM. Please wait"
    })
    return;
  }

  IP_MAP.set(req.ip, Date.now())
  next()

})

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
