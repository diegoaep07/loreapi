import express from "express";
import type { Express, Request, Response } from "express";
import { person, group, universes } from "loredata";
import type { UniverseMeta } from "loredata";
import { env, uptime } from 'node:process'

const app: Express = express();
const SERVER_PORT: string | number = env.PORT || 8080;

// Reurns a random universe
function getRandomUniverse(): UniverseMeta | undefined {
  const allUniverses: UniverseMeta[] = universes();
  return allUniverses[Math.round(Math.random() * (allUniverses.length-1))];
}

// Returns all the data from the universe-id the user requested
function userRequestedUniverse(
  id: string | string[] | undefined,
): UniverseMeta | undefined {
  return universes().filter((universe) => universe.id === id)[0];
}

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", uptime: uptime() });
});

// GET a random persona from a random universe
app.get("/persona", (req: Request, res: Response): void => {
  const randomUniverse: UniverseMeta | undefined = getRandomUniverse();
  if (randomUniverse === undefined) {
    console.log(`An error ocurred on GET a random person from the ${randomUniverse} universe.`)
    res.status(500).json({ message: "An error ocurred on the server." });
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
        message: "The Seed Parameter must be a Number.",
      });
    }
  } else {
    res.status(400).json({
      message: "The Requested Universe doesn't exists.",
    });
  }
});

// GET a group of 0 < N < 100 personas from a random universe 
app.get("/group/:size", (req: Request, res: Response): void => {
  const requestedGroupSize: number = Number(req.params.size)
  const randomUniverse: UniverseMeta | undefined = getRandomUniverse()
  
  if (0 < requestedGroupSize && requestedGroupSize < 100) {
    if (randomUniverse !== undefined) {
    res.status(200).json(group({ universe: randomUniverse.id, size: requestedGroupSize }))
    } else {
      console.log(`\tAn error ocurred on GET group of size: ${requestedGroupSize}, from the ${randomUniverse} universe.`)
      res.status(500).json({
        message: "An error ocurred on the server."
      })
    }
  } else {
    res.status(400).json({
      message: "The size parameter must be between 0 an 100."
    })
  }
}) 

// GET a group of 0 < N < 100 personas from a specified universe 
app.get("/group/:universe/:size", (req: Request, res: Response): void => {
  const requestedGroupSize: number = Number(req.params.size)
  const requestedUniverse: UniverseMeta | undefined = userRequestedUniverse(req.params.universe)

  if(requestedUniverse !== undefined) {  
    if(0 < requestedGroupSize && requestedGroupSize < 100) {
      res.status(200).json(group({ universe: requestedUniverse.id, size: requestedGroupSize }))
    } else {
      res.status(400).json({
        message: "The size parameter must be between 0 an 100."
      })
    }
  } else {
    res.status(400).json({
      message: "The requested Universe doesn't exists."
    })
  }
})

// GET the universes list
app.get("/universes", (req: Request, res: Response): void => {
  res.status(200).json(universes())
})

// 404 Error Handling
app.use((req: Request, res: Response, next) => {
  res.status(404).json({
    message: "Couldn't find that."
  })
});

app.listen(Number(SERVER_PORT), '0.0.0.0', (): void => {
  console.log("Server running on port ", SERVER_PORT);
});
