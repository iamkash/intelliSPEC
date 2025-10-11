import { Injectable, Logger, OnModuleDestroy } from "@nestjs/common";
import { Kafka, KafkaConfig, Producer, logLevel, SASLOptions } from "kafkajs";
import { EventPublisher, MetadataChangeEvent } from "@intellispec/metadata-registry";

interface KafkaPublisherOptions {
  clientId: string;
  brokers: string[];
  topic: string;
  ssl?: boolean;
  sasl?: SASLOptions;
}

@Injectable()
export class KafkaEventPublisher implements EventPublisher, OnModuleDestroy {
  private readonly logger = new Logger(KafkaEventPublisher.name);
  private readonly kafka: Kafka;
  private readonly producer: Producer;
  private connected = false;

  constructor(private readonly options: KafkaPublisherOptions) {
    const config: KafkaConfig = {
      clientId: options.clientId,
      brokers: options.brokers,
      ssl: options.ssl,
      sasl: options.sasl,
      logLevel: logLevel.NOTHING
    };

    this.kafka = new Kafka(config);
    this.producer = this.kafka.producer({
      allowAutoTopicCreation: false
    });
  }

  async publish(event: MetadataChangeEvent): Promise<void> {
    await this.ensureConnected();
    await this.producer.send({
      topic: this.options.topic,
      messages: [
        {
          key: `${event.tenantId}:${event.nodeId}`,
          value: JSON.stringify(event),
          headers: {
            "x-operation": event.operation
          }
        }
      ]
    });
  }

  async onModuleDestroy(): Promise<void> {
    if (!this.connected) {
      return;
    }
    this.logger.log("Disconnecting Kafka producer");
    await this.producer.disconnect();
  }

  private async ensureConnected(): Promise<void> {
    if (this.connected) {
      return;
    }

    this.logger.log(`Connecting Kafka producer to ${this.options.brokers.join(",")}`);
    await this.producer.connect();
    this.connected = true;
  }
}
