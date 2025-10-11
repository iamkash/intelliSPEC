"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var KafkaEventPublisher_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.KafkaEventPublisher = void 0;
const common_1 = require("@nestjs/common");
const kafkajs_1 = require("kafkajs");
let KafkaEventPublisher = KafkaEventPublisher_1 = class KafkaEventPublisher {
    constructor(options) {
        this.options = options;
        this.logger = new common_1.Logger(KafkaEventPublisher_1.name);
        this.connected = false;
        const config = {
            clientId: options.clientId,
            brokers: options.brokers,
            ssl: options.ssl,
            sasl: options.sasl,
            logLevel: kafkajs_1.logLevel.NOTHING
        };
        this.kafka = new kafkajs_1.Kafka(config);
        this.producer = this.kafka.producer({
            allowAutoTopicCreation: false
        });
    }
    async publish(event) {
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
    async onModuleDestroy() {
        if (!this.connected) {
            return;
        }
        this.logger.log("Disconnecting Kafka producer");
        await this.producer.disconnect();
    }
    async ensureConnected() {
        if (this.connected) {
            return;
        }
        this.logger.log(`Connecting Kafka producer to ${this.options.brokers.join(",")}`);
        await this.producer.connect();
        this.connected = true;
    }
};
exports.KafkaEventPublisher = KafkaEventPublisher;
exports.KafkaEventPublisher = KafkaEventPublisher = KafkaEventPublisher_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [Object])
], KafkaEventPublisher);
//# sourceMappingURL=kafka-event-publisher.js.map