import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { MetadataModule } from "./metadata.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MetadataModule
  ]
})
export class AppModule {}
