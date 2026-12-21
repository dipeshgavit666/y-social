import { Request, Response } from "express";

const healthcheck = async (req: Request, res: Response) => {
  res.status(200).json({
    status: "OK",
    message: "Health check: Y Social API is running.",
  });
};

export default healthcheck;
