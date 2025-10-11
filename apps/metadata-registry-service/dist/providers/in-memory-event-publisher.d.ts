import { EventPublisher, MetadataChangeEvent } from "@intellispec/metadata-registry";
export declare class InMemoryEventPublisher implements EventPublisher {
    private readonly events;
    publish(event: MetadataChangeEvent): Promise<void>;
    getPublishedEvents(): MetadataChangeEvent[];
}
