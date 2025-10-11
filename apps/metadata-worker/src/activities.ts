import { Kafka, logLevel, type SASLOptions } from "kafkajs";

export type SupportedSASLOptions = Extract<
  SASLOptions,
  { mechanism: "plain" | "scram-sha-256" | "scram-sha-512" }
>;

export interface MetadataActivitiesConfig {
  metadataServiceUrl: string;
  kafka?: {
    clientId: string;
    brokers: string[];
    topic: string;
    ssl?: boolean;
    sasl?: SupportedSASLOptions;
  };
}

export interface ActivityContext {
  shutdown(): Promise<void>;
  activities: {
    persistAssetObservation(input: { tenantId: string; nodeId: string; assets: string[] }): Promise<void>;
    publishKafkaEvent(input: { topic?: string; payload: Record<string, unknown> }): Promise<void>;
  };
}

export function createMetadataActivities(config: MetadataActivitiesConfig): ActivityContext {
  const kafkaProducer = config.kafka
    ? new Kafka({
        clientId: config.kafka.clientId,
        brokers: config.kafka.brokers,
        ssl: config.kafka.ssl,
        sasl: config.kafka.sasl,
        logLevel: logLevel.NOTHING
      }).producer({ allowAutoTopicCreation: false })
    : null;

  let kafkaReady = false;
  const metadataUrl = config.metadataServiceUrl.replace(/\/$/, "");

  async function ensureKafka(): Promise<void> {
    if (!kafkaProducer || kafkaReady) {
      return;
    }
    await kafkaProducer.connect();
    kafkaReady = true;
  }

  return {
    activities: {
      async persistAssetObservation({ tenantId, nodeId, assets }) {
        const response = await fetch(`${metadataUrl}/metadata/nodes/${nodeId}`, {
          method: "PUT",
          headers: {
            "content-type": "application/json"
          },
          body: JSON.stringify({
            tenantId,
            attributes: {
              lastIngestedAssets: assets,
              lastIngestedAt: new Date().toISOString()
            }
          })
        });

        if (!response.ok) {
          const text = await response.text();
          throw new Error(`Failed to persist metadata observation: ${response.status} ${text}`);
        }
      },
      async publishKafkaEvent({ topic, payload }) {
        if (!kafkaProducer) {
          return;
        }

        await ensureKafka();
        await kafkaProducer.send({
          topic: topic ?? config.kafka!.topic,
          messages: [
            {
              key: payload["nodeId"]?.toString() ?? undefined,
              value: JSON.stringify(payload)
            }
          ]
        });
      }
    },
    async shutdown() {
      if (kafkaProducer && kafkaReady) {
        await kafkaProducer.disconnect();
      }
    }
  };
}
