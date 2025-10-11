import { Injectable } from "@nestjs/common";
import { EventPublisher, MetadataChangeEvent } from "@intellispec/metadata-registry";

@Injectable()
export class InMemoryEventPublisher implements EventPublisher {
  private readonly events: MetadataChangeEvent[] = [];

  async publish(event: MetadataChangeEvent): Promise<void> {
    this.events.push(event);
  }

  getPublishedEvents(): MetadataChangeEvent[] {
    return [...this.events];
  }
}
