import { OnModuleDestroy } from "@nestjs/common";
import { SASLOptions } from "kafkajs";
import { EventPublisher, MetadataChangeEvent } from "@intellispec/metadata-registry";
interface KafkaPublisherOptions {
    clientId: string;
    brokers: string[];
    topic: string;
    ssl?: boolean;
    sasl?: SASLOptions;
}
export declare class KafkaEventPublisher implements EventPublisher, OnModuleDestroy {
    private readonly options;
    private readonly logger;
    private readonly kafka;
    private readonly producer;
    private connected;
    constructor(options: KafkaPublisherOptions);
    publish(event: MetadataChangeEvent): Promise<void>;
    onModuleDestroy(): Promise<void>;
    private ensureConnected;
}
export {};
