import { Controller, Get, Res } from "@nestjs/common";
import { FastifyReply } from "fastify";
import { registry } from "../providers/prometheus.registry";

@Controller()
export class MetricsController {
  @Get("metrics")
  async metrics(@Res() res: FastifyReply) {
    const payload = await registry.metrics();
    res.header("content-type", registry.contentType);
    res.send(payload);
  }
}
